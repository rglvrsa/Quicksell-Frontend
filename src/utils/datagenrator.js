
const firstNames = [
  'Aarav', 'Vihaan', 'Isha', 'Advait', 'Ananya', 'Rohan', 'Priya', 'Karan', 'Aditi', 'Arjun',
  'Meera', 'Krishna', 'Diya', 'Ishaan', 'Sneha', 'Kabir', 'Riya', 'Om', 'Sanya', 'Aditya',
  'Kavya', 'Rahul', 'Nisha', 'Dev', 'Tanvi', 'Ayaan', 'Simran', 'Manav', 'Neha', 'Arnav'
];

const lastNames = [
  'Sharma', 'Verma', 'Patel', 'Reddy', 'Gupta', 'Iyer', 'Kumar', 'Nair', 'Singh', 'Das',
  'Mehta', 'Chopra', 'Rao', 'Joshi', 'Bhat', 'Naidu', 'Chatterjee', 'Pandey', 'Mishra', 'Yadav',
  'Banerjee', 'Pillai', 'Thakur', 'Ghosh', 'Srinivasan', 'Kapoor', 'Shetty', 'Menon', 'Agarwal', 'Rajput'
];

const domains = [
  'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'rediffmail.com',
  'tcs.com', 'infosys.com', 'wipro.com', 'zoho.com', 'mail.com',"quicksell.org"
];

const agents = [
  'Riya Mehta', 'Aarav Sharma', 'Neha Patel', 'Rohan Gupta', 'Ananya Reddy',
  'Karan Singh', 'Diya Nair', 'Aditya Kumar', 'Meera Das', 'Kabir Joshi'
];

function generatePhoneNumber() {
  const firstDigit = 6 + Math.floor(Math.random() * 4);
  const rest = Math.floor(100000000 + Math.random() * 900000000);
  return `+91${firstDigit}${rest}`;
}

function generateEmail(name) {
  const domain = domains[Math.floor(Math.random() * domains.length)];
  const username = name.toLowerCase().replace(/\s+/g, '.');
  const addNumber = Math.random() > 0.8;
  const suffix = addNumber ? Math.floor(Math.random() * 999) : '';
  return `${username}${suffix}@${domain}`;
}

function generateDate() {
  const now = Date.now();
  const daysAgo = Math.floor(Math.random() * 365);
  const hoursAgo = Math.floor(Math.random() * 24);
  const minutesAgo = Math.floor(Math.random() * 60);
  return new Date(
    now - (daysAgo * 24 * 60 * 60 * 1000)
        - (hoursAgo * 60 * 60 * 1000)
        - (minutesAgo * 60 * 1000)
  );
}

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

export function generateCustomers(count) {
  const customers = [];
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;

    customers.push({
      id: i + 1,
      name,
      phone: generatePhoneNumber(),
      email: generateEmail(name),
      score: Math.floor(Math.random() * 100) + 1,
      lastMessageAt: generateDate(),
      addedBy: agents[Math.floor(Math.random() * agents.length)],
      avatar: getInitials(name)
    });
  }
  return customers;
}

export function getScoreClass(score) {
  if (score >= 70) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

export function formatDate(date) {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);
  const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
  if (diffInDays < 7) return `${Math.floor(diffInDays)}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}
