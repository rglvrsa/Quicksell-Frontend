import React, { useState, createContext, useContext } from "react";
import "./Navbar.css" 

// Create Dark Mode Context
export const DarkModeContext = createContext();

export const useDarkMode = () => {
  const context = useContext(DarkModeContext);
  if (!context) {
    throw new Error("useDarkMode must be used within DarkModeProvider");
  }
  return context;
};

const Navbar = ({ children }) => {
    const [hovered, setHovered] = useState(null);
    const [isDarkMode, setIsDarkMode] = useState(false);

    const icons = [
    { name: "facebook", outline: "ri-facebook-line", fill: "ri-facebook-fill" },
    { name: "linkedin", outline: "ri-linkedin-line", fill: "ri-linkedin-fill" },
    { name: "instagram", outline: "ri-instagram-line", fill: "ri-instagram-fill" },
  ];

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.setAttribute('data-theme', !isDarkMode ? 'dark' : 'light');
  };

  return (
    <DarkModeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
      <>
        <div id="navbar" data-theme={isDarkMode ? 'dark' : 'light'}>
            <div id="navleft"><img src="Images/Doubletick Logo.png" alt="Logo" /></div>
            <div id="navright">
              <div id="socials">
                {icons.map((icon) => (
            <div
              key={icon.name}
              onMouseEnter={() => setHovered(icon.name)}
              onMouseLeave={() => setHovered(null)}
              style={{
                cursor: "pointer",
                transition: "0.8s"          
                }}
            >
              <i
                className={
                  hovered === icon.name ? icon.fill : icon.outline
                }
              ></i>
            </div>
          ))}
              </div>
              <button 
                id="dark-mode-toggle"
                onClick={toggleDarkMode}
                title={isDarkMode ? "Light Mode" : "Dark Mode"}
              >
                {isDarkMode ? "☀️" : "🌙"}
              </button>
            </div>
        </div>
        {children}
      </>
    </DarkModeContext.Provider>
  )
}

export default Navbar