// common.js - Shared functions across all pages

// ============================================
// API CONFIGURATION
// ============================================
const API_BASE_URL = "https://your-api-domain.com/api"; // Replace with your actual API base URL

const DISABLE_AUTHENTICATION = true; // Set to true to disable authentication (for development/testing)

const API_ENDPOINTS = {
  // Authentication
  login: "/auth/login",
  register: "/auth/register",
  logout: "/auth/logout",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
  changePassword: "/auth/change-password",

  // API Keys
  createApiKey: "/api-keys/create",
  getApiKeys: "/api-keys/list",
  deleteApiKey: "/api-keys/delete",

  // Usage
  getUsage: "/usage/statistics",

  // User
  getUserInfo: "/user/profile",
};

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

// Check if user is authenticated
function isAuthenticated() {
  // Since we're using session-based auth, check if session exists
  // This should be validated by making an API call to check session validity
  if (DISABLE_AUTHENTICATION) {
    return true;
  }
  return sessionStorage.getItem("isLoggedIn") === "true";
}

// Redirect to login if not authenticated
function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = "index.html";
  }
}

// Redirect to dashboard if already authenticated
function redirectIfAuthenticated() {
  if (isAuthenticated()) {
    window.location.href = "dashboard.html";
  }
}

// ============================================
// API REQUEST FUNCTIONS
// ============================================

// Generic API request function
async function apiRequest(endpoint, method = "GET", data = null) {
  try {
    const options = {
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // Important for session-based auth
    };

    if (data && (method === "POST" || method === "PUT" || method === "PATCH")) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(API_BASE_URL + endpoint, options);
    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || "An error occurred");
    }

    return responseData;
  } catch (error) {
    console.error("API Request Error:", error);
    throw error;
  }
}

// ============================================
// TOAST NOTIFICATION FUNCTIONS
// ============================================

function showToast(message, type = "info") {
  const toastElement = document.getElementById("toastMessage");
  const toastBody = toastElement.querySelector(".toast-body");
  const toastHeader = toastElement.querySelector(".toast-header");

  // Set message
  toastBody.textContent = message;

  // Set color based on type
  toastHeader.classList.remove(
    "bg-success",
    "bg-danger",
    "bg-warning",
    "bg-info",
    "text-white"
  );

  if (type === "success") {
    toastHeader.classList.add("bg-success", "text-white");
  } else if (type === "error") {
    toastHeader.classList.add("bg-danger", "text-white");
  } else if (type === "warning") {
    toastHeader.classList.add("bg-warning", "text-white");
  } else {
    toastHeader.classList.add("bg-info", "text-white");
  }

  // Show toast
  const toast = new bootstrap.Toast(toastElement);
  toast.show();
}

// ============================================
// FORM VALIDATION FUNCTIONS
// ============================================

// Add Bootstrap validation classes
function validateForm(formElement) {
  formElement.classList.add("was-validated");
  return formElement.checkValidity();
}

// Clear validation classes
function clearValidation(formElement) {
  formElement.classList.remove("was-validated");
  const inputs = formElement.querySelectorAll(".form-control");
  inputs.forEach((input) => {
    input.classList.remove("is-invalid", "is-valid");
  });
}

// Validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate passwords match
function passwordsMatch(password, confirmPassword) {
  return password === confirmPassword;
}

// ============================================
// THEME FUNCTIONS (Dark/Light Mode)
// ============================================

// Initialize theme
function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
  updateThemeButton(savedTheme);
}

// Apply theme
function applyTheme(theme) {
  if (theme === "dark") {
    document.body.setAttribute("data-bs-theme", "dark");
    document.body.classList.add("dark-mode");
  } else {
    document.body.removeAttribute("data-bs-theme");
    document.body.classList.remove("dark-mode");
  }
  localStorage.setItem("theme", theme);
}

// Toggle theme
function toggleTheme() {
  const currentTheme = localStorage.getItem("theme") || "light";
  const newTheme = currentTheme === "light" ? "dark" : "light";
  applyTheme(newTheme);
  updateThemeButton(newTheme);
}

// Update theme button
function updateThemeButton(theme) {
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  if (themeToggle && themeIcon) {
    if (theme === "dark") {
      themeIcon.textContent = "☀️";
      themeToggle.childNodes[1].textContent = " Light Mode";
    } else {
      themeIcon.textContent = "🌙";
      themeToggle.childNodes[1].textContent = " Dark Mode";
    }
  }
}

// ============================================
// LOGOUT FUNCTION
// ============================================

async function logout() {
  try {
    // Call logout API endpoint
    await apiRequest(API_ENDPOINTS.logout, "POST");

    // Clear session
    sessionStorage.clear();

    // Show success message
    showToast("Logged out successfully", "success");

    // Redirect to login
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  } catch (error) {
    console.error("Logout error:", error);
    // Clear session anyway
    sessionStorage.clear();
    window.location.href = "index.html";
  }
}

// ============================================
// USER INFO FUNCTIONS
// ============================================

async function loadUserInfo() {
  try {
    // API Call: GET user profile information
    const response = await apiRequest(API_ENDPOINTS.getUserInfo, "GET");

    // Update user info in UI
    const userEmailElements = document.querySelectorAll("#userEmail");
    const userNameElements = document.querySelectorAll("#userName");

    if (response.email) {
      userEmailElements.forEach((el) => (el.textContent = response.email));
    }

    if (response.name) {
      userNameElements.forEach((el) => (el.textContent = response.name));
    }

    return response;
  } catch (error) {
    console.error("Error loading user info:", error);
    // If unauthorized, redirect to login
    if (
      error.message.includes("unauthorized") ||
      error.message.includes("401")
    ) {
      sessionStorage.clear();
      window.location.href = "index.html";
    }
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Copy to clipboard
function copyToClipboard(text) {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      showToast("Copied to clipboard!", "success");
    })
    .catch((err) => {
      console.error("Failed to copy:", err);
      showToast("Failed to copy", "error");
    });
}

// ============================================
// DOCUMENT READY
// ============================================

$(document).ready(function () {
  // Initialize theme
  initTheme();

  // Theme toggle event listener
  $(document).on("click", "#themeToggle", function () {
    toggleTheme();
  });

  // Logout button event listeners
  $(document).on("click", "#logoutBtn, #logoutBtnBottom", function () {
    logout();
  });
});
