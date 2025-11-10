import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { generateCustomers, getScoreClass, formatDate } from '../../utils/datagenrator';
import { useDarkMode } from '../../components/Navbar/Navbar';
import './CustomerTable.css';
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
const ROWS_PER_PAGE = 30;
const BUFFER_SIZE = 15;
const ROW_HEIGHT = 73;
const MAX_SCROLL_HEIGHT = 5e5;

function CustomersTable() {



  // Initialize Lenis once and keep in a ref (avoid re-instantiating on every render)
  const lenisRef = useRef(null);
  useEffect(() => {
    lenisRef.current = new Lenis();

    let rafId = null;
    const loop = (time) => {
      if (lenisRef.current) lenisRef.current.raf(time);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      // try to stop/destroy lenis if API available
      try {
        if (lenisRef.current && typeof lenisRef.current.destroy === 'function') {
          lenisRef.current.destroy();
        }
      } catch (e) {
        /* ignore */
      }
      lenisRef.current = null;
    };
  }, []);



  const { isDarkMode } = useDarkMode();
  const [allCustomers, setAllCustomers] = useState([]);
  const [isGenerating, setIsGenerating] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortField, setSortField] = useState(null);
  const [sortDirection, setSortDirection] = useState(null);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: ROWS_PER_PAGE });
  const [scrollPosition, setScrollPosition] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const tableBodyRef = useRef(null);
  const scrollTimeoutRef = useRef(null);


  useEffect(() => {
    const el = tableBodyRef.current;
    if (!el) return;

    const onWheel = (e) => {
      if (el.scrollHeight > el.clientHeight) {
        e.stopPropagation();
      }
    };

    const onTouch = (e) => {
      if (el.scrollHeight > el.clientHeight) {
        e.stopPropagation();
      }
    };

    const onEnter = () => {
      try {
        if (lenisRef.current && typeof lenisRef.current.stop === 'function') {
          lenisRef.current.stop();
        }
      } catch (err) {
        // ignore if API not present
      }
    };

    const onLeave = () => {
      try {
        if (lenisRef.current && typeof lenisRef.current.start === 'function') {
          lenisRef.current.start();
        }
      } catch (err) {
        // ignore
      }
    };

    el.addEventListener('wheel', onWheel, { passive: true });
    el.addEventListener('touchmove', onTouch, { passive: true });
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);

    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchmove', onTouch);
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const data = generateCustomers(1000000); 
      setAllCustomers(data);
      setIsGenerating(false);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      if (tableBodyRef.current) {
        tableBodyRef.current.scrollTop = 0;
      }
      setVisibleRange({ start: 0, end: ROWS_PER_PAGE });
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const filteredAndSortedCustomers = useMemo(() => {
    let result = allCustomers.slice();

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase().trim();
      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
    }

    if (sortField && sortDirection) {
      result.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];

        if (sortField === 'lastMessageAt') {
          aVal = new Date(aVal).getTime();
          bVal = new Date(bVal).getTime();
        }

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [allCustomers, debouncedSearch, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else if (sortDirection === 'desc') {
        setSortDirection(null);
        setSortField(null);
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleScroll = useCallback(() => {
    if (!tableBodyRef.current) return;

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      const scrollTop = tableBodyRef.current.scrollTop;
      const totalHeight = filteredAndSortedCustomers.length * ROW_HEIGHT;
      const scale = totalHeight > MAX_SCROLL_HEIGHT ? (MAX_SCROLL_HEIGHT / totalHeight) : 1;
      const logicalScrollTop = scrollTop / scale;

      // Store the actual scroll position for display
      setScrollPosition(logicalScrollTop);

      const startIndex = Math.max(0, Math.floor(logicalScrollTop / ROW_HEIGHT) - BUFFER_SIZE);
      const endIndex = Math.min(
        filteredAndSortedCustomers.length,
        startIndex + ROWS_PER_PAGE + (BUFFER_SIZE * 2)
      );
      setVisibleRange({ start: startIndex, end: endIndex });
    }, 50);
  }, [filteredAndSortedCustomers.length]);

  useEffect(() => {
    const el = tableBodyRef.current;
    if (el) {
      el.addEventListener('scroll', handleScroll);
      return () => el.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  const visibleCustomers = filteredAndSortedCustomers.slice(visibleRange.start, visibleRange.end);
  const totalHeight = filteredAndSortedCustomers.length * ROW_HEIGHT;
  const offsetY = visibleRange.start * ROW_HEIGHT;
  const scale = totalHeight > MAX_SCROLL_HEIGHT ? (MAX_SCROLL_HEIGHT / totalHeight) : 1;
  const scaledTotalHeight = Math.max(1, totalHeight * scale);
  const scaledOffsetY = offsetY * scale;

  
  const displayStartRow = Math.max(0, Math.floor(scrollPosition / ROW_HEIGHT));
  const viewportHeight = 70 * window.innerHeight / 100; 
  const displayEndRow = Math.min(
    filteredAndSortedCustomers.length,
    displayStartRow + Math.ceil(viewportHeight / ROW_HEIGHT)
  );

  const getSortIcon = (field) => {
    if (sortField !== field) return '↕';
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="customers-container" data-theme={isDarkMode ? 'dark' : 'light'}>
      <div className="header">
        <h1 className="title">Customers</h1>
        <p className="subtitle">
          {isGenerating ? 'Loading customers...' : `${filteredAndSortedCustomers.length.toLocaleString()} total customers`}
        </p>
      </div>

      {!isGenerating && (
        <div className="customers-stats">
          <div className="stat-card">
            <div className="stat-label">Total Customers</div>
            <div className="stat-value">{allCustomers.length.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Filtered Results</div>
            <div className="stat-value">{filteredAndSortedCustomers.length.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Showing Rows</div>
            <div className="stat-value">{displayStartRow + 1}-{displayEndRow}</div>
          </div>
        </div>
      )}

      <div className="customers-controls">
        <div className="search-box">
          <span className="search-icon"><i className="ri-search-line"></i></span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={isGenerating}
          />
        </div>

        <div className="filters-dropdown">
          <button
            className="filters-button"
            onClick={() => setShowFilters(!showFilters)}
            disabled={isGenerating}
          >
            <span>Filters</span>
            <span>{showFilters ? <i className="ri-triangle-fill"></i> : '▼'}</span>
          </button>

          {showFilters && (
            <div className="filters-menu">
              <div className="filters-menu-title">Filter Options (Dummy)</div>
              <div className="filter-group">
                <label className="filter-label">Score Range</label>
                <select className="filter-select">
                  <option>All Scores</option>
                  <option>High (70-100)</option>
                  <option>Medium (40-69)</option>
                  <option>Low (1-39)</option>
                </select>
              </div>
              <div className="filter-group">
                <label className="filter-label">Added By</label>
                <select className="filter-select">
                  <option>All Agents</option>
                  <option>Sarah Chen</option>
                  <option>Mike Johnson</option>
                  <option>Lisa Anderson</option>
                </select>
              </div>
              <div className="filter-group">
                <label className="filter-label">Date Range</label>
                <select className="filter-select">
                  <option>All Time</option>
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="table-container">
        {isGenerating ? (
          <div className="loading-row">
            <div className="loading-spinner"></div>
            <p style={{ marginTop: 16 }}>Generating 1,000,000 customer records...</p>
          </div>
        ) : filteredAndSortedCustomers.length === 0 ? (
          <div className="empty-state">            
            <div className="empty-state-text">No customers found matching your search</div>
          </div>
        ) : (
          <div className="table-wrapper" ref={tableBodyRef} style={{ overflowY: 'scroll', maxHeight: '70vh', position: 'relative', willChange: 'scroll-position', contain: 'layout style paint' }}>
            {/* Header table with sticky header */}
            <table className="customers-table" style={{ borderCollapse: 'collapse', width: '100%', position: 'sticky', top: 0, zIndex: 10 }}>
              <colgroup>
                <col style={{ width: '20%' }} />
                <col style={{ width: '15%' }} />
                <col style={{ width: '25%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '15%' }} />
                <col style={{ width: '15%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')} className={sortField === 'name' ? 'sorted' : ''}>
                    <div className="th-content">
                      <span>Customer</span>
                      <span className="sort-icon">{getSortIcon('name')}</span>
                    </div>
                  </th>
                  <th onClick={() => handleSort('phone')} className={sortField === 'phone' ? 'sorted' : ''}>
                    <div className="th-content">
                      <span>Phone</span>
                      <span className="sort-icon">{getSortIcon('phone')}</span>
                    </div>
                  </th>
                  <th onClick={() => handleSort('email')} className={sortField === 'email' ? 'sorted' : ''}>
                    <div className="th-content">
                      <span>Email</span>
                      <span className="sort-icon">{getSortIcon('email')}</span>
                    </div>
                  </th>
                  <th onClick={() => handleSort('score')} className={sortField === 'score' ? 'sorted' : ''}>
                    <div className="th-content">
                      <span>Score</span>
                      <span className="sort-icon">{getSortIcon('score')}</span>
                    </div>
                  </th>
                  <th onClick={() => handleSort('lastMessageAt')} className={sortField === 'lastMessageAt' ? 'sorted' : ''}>
                    <div className="th-content">
                      <span>Last Message</span>
                      <span className="sort-icon">{getSortIcon('lastMessageAt')}</span>
                    </div>
                  </th>
                  <th onClick={() => handleSort('addedBy')} className={sortField === 'addedBy' ? 'sorted' : ''}>
                    <div className="th-content">
                      <span>Added By</span>
                      <span className="sort-icon">{getSortIcon('addedBy')}</span>
                    </div>
                  </th>
                </tr>
              </thead>
            </table>

            {/* Spacer to control scrollbar + visible rows table */}
            <div style={{ height: `${scaledTotalHeight}px`, position: 'relative', pointerEvents: 'none' }}>
              <div style={{ position: 'absolute', top: `${scaledOffsetY}px`, left: 0, right: 0, width: '100%', pointerEvents: 'auto' }}>
                <table className="customers-table" style={{ borderCollapse: 'collapse', width: '100%', willChange: 'transform' }}>
                  <colgroup>
                    <col style={{ width: '20%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '25%' }} />
                    <col style={{ width: '10%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '15%' }} />
                  </colgroup>
                  <tbody>
                    {visibleCustomers.map((customer) => (
                      <tr key={customer.id} style={{ height: ROW_HEIGHT }}>
                        <td>
                          <div className="customer-avatar-cell">
                            <div className="customer-avatar">{customer.avatar}</div>
                            <span className="customer-name">{customer.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="contact-phone">{customer.phone}</span>
                        </td>
                        <td>
                          <span className="contact-email">{customer.email}</span>
                        </td>
                        <td>
                          <span className={`score-badge ${getScoreClass(customer.score)}`}>
                            {customer.score}
                          </span>
                        </td>
                        <td>
                          <span className="date-cell">{formatDate(new Date(customer.lastMessageAt))}</span>
                        </td>
                        <td>{customer.addedBy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


export default CustomersTable;