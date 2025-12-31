// ========================================
// USER DATABASE (Demo - In production use backend)
// ========================================
const users = [
  {
    username: "admin",
    password: "admin123",
    role: "administrator",
    fullName: "Administrator"
  },
  {
    username: "user",
    password: "user123",
    role: "user",
    fullName: "Regular User"
  }
];

// ========================================
// PASSWORD HASHING (Simple for demo)
// ========================================
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

// ========================================
// LOGIN FUNCTION
// ========================================
function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const errorElement = document.getElementById("error");
  
  // Clear previous error
  errorElement.innerHTML = "";
  
  // Validation
  if (!username || !password) {
    errorElement.innerHTML = '<i class="fas fa-exclamation-circle"></i> Username dan password harus diisi!';
    return;
  }
  
  // Find user
  const user = users.find(u => u.username === username);
  
  if (!user) {
    errorElement.innerHTML = '<i class="fas fa-times-circle"></i> Username tidak ditemukan!';
    shakeLogin();
    return;
  }
  
  // Verify password
  if (user.password !== password) {
    errorElement.innerHTML = '<i class="fas fa-times-circle"></i> Password salah!';
    shakeLogin();
    logFailedAttempt(username);
    return;
  }
  
  // Check if account is locked
  if (isAccountLocked(username)) {
    errorElement.innerHTML = '<i class="fas fa-lock"></i> Account terkunci! Coba lagi nanti.';
    return;
  }
  
  // Successful login
  const sessionToken = generateSessionToken();
  const loginTime = new Date().toISOString();
  
  // Store session data
  localStorage.setItem("login", "true");
  localStorage.setItem("username", user.fullName);
  localStorage.setItem("userRole", user.role);
  localStorage.setItem("sessionToken", sessionToken);
  localStorage.setItem("loginTime", loginTime);
  
  // Clear failed attempts
  clearFailedAttempts(username);
  
  // Log login activity
  logLoginActivity(username, true);
  
  // Show success message
  showSuccessMessage();
  
  // Redirect to main page
  setTimeout(() => {
    window.location.href = "index.html";
  }, 1000);
}

// ========================================
// SESSION TOKEN GENERATION
// ========================================
function generateSessionToken() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return simpleHash(timestamp + random);
}

// ========================================
// FAILED LOGIN ATTEMPTS TRACKING
// ========================================
function logFailedAttempt(username) {
  const key = `failed_${username}`;
  const attempts = JSON.parse(localStorage.getItem(key) || '[]');
  
  attempts.push({
    timestamp: Date.now(),
    ip: "127.0.0.1" // In production, get real IP
  });
  
  // Keep only last 5 attempts
  if (attempts.length > 5) {
    attempts.shift();
  }
  
  localStorage.setItem(key, JSON.stringify(attempts));
  
  // Lock account after 5 failed attempts
  if (attempts.length >= 5) {
    lockAccount(username);
  }
}

function clearFailedAttempts(username) {
  const key = `failed_${username}`;
  localStorage.removeItem(key);
  localStorage.removeItem(`locked_${username}`);
}

function lockAccount(username) {
  const lockUntil = Date.now() + (15 * 60 * 1000); // Lock for 15 minutes
  localStorage.setItem(`locked_${username}`, lockUntil.toString());
}

function isAccountLocked(username) {
  const lockUntil = localStorage.getItem(`locked_${username}`);
  if (!lockUntil) return false;
  
  if (Date.now() < parseInt(lockUntil)) {
    return true;
  }
  
  // Lock expired, remove it
  localStorage.removeItem(`locked_${username}`);
  return false;
}

// ========================================
// LOGIN ACTIVITY LOG
// ========================================
function logLoginActivity(username, success) {
  const activities = JSON.parse(localStorage.getItem('loginActivities') || '[]');
  
  activities.push({
    username,
    success,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent
  });
  
  // Keep only last 50 activities
  if (activities.length > 50) {
    activities.shift();
  }
  
  localStorage.setItem('loginActivities', JSON.stringify(activities));
}

// ========================================
// UI EFFECTS
// ========================================
function shakeLogin() {
  const card = document.querySelector('.login-card');
  card.style.animation = 'shake 0.5s';
  setTimeout(() => {
    card.style.animation = '';
  }, 500);
}

function showSuccessMessage() {
  const errorElement = document.getElementById("error");
  errorElement.style.color = '#10b981';
  errorElement.innerHTML = '<i class="fas fa-check-circle"></i> Login berhasil! Redirecting...';
}

// Add shake animation to CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
    20%, 40%, 60%, 80% { transform: translateX(10px); }
  }
`;
document.head.appendChild(style);

// ========================================
// ENTER KEY SUPPORT
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  
  if (usernameInput) {
    usernameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        passwordInput.focus();
      }
    });
  }
  
  if (passwordInput) {
    passwordInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        login();
      }
    });
  }
  
  // Auto focus username field
  if (usernameInput) {
    usernameInput.focus();
  }
  
  // Check if already logged in
  if (localStorage.getItem('login') === 'true') {
    const sessionToken = localStorage.getItem('sessionToken');
    if (sessionToken && isSessionValid()) {
      window.location.href = 'index.html';
    } else {
      // Session expired, clear it
      localStorage.removeItem('login');
      localStorage.removeItem('sessionToken');
    }
  }
});

// ========================================
// SESSION VALIDATION
// ========================================
function isSessionValid() {
  const loginTime = localStorage.getItem('loginTime');
  if (!loginTime) return false;
  
  const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours
  const elapsed = Date.now() - new Date(loginTime).getTime();
  
  return elapsed < sessionDuration;
}
