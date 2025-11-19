// login.js - Login page functionality

$(document).ready(function () {
  // Redirect if already authenticated
  redirectIfAuthenticated();

  // Login form submission
  $("#loginForm").on("submit", async function (e) {
    e.preventDefault();

    // Get form values
    const email = $("#email").val().trim();
    const password = $("#password").val();
    const rememberMe = $("#rememberMe").is(":checked");

    // Validate form
    if (!validateForm(this)) {
      return;
    }

    // Validate email format
    if (!isValidEmail(email)) {
      $("#email").addClass("is-invalid");
      showToast("Please enter a valid email address", "error");
      return;
    }

    try {
      // Disable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn
        .prop("disabled", true)
        .html(
          '<span class="spinner-border spinner-border-sm me-2"></span>Logging in...'
        );

      // API Call: POST /auth/login
      const response = await apiRequest(API_ENDPOINTS.login, "POST", {
        email: email,
        password: password,
        rememberMe: rememberMe,
      });

      // Store authentication state
      sessionStorage.setItem("isLoggedIn", "true");

      // Store user info if provided
      if (response.user) {
        sessionStorage.setItem("userEmail", response.user.email);
        sessionStorage.setItem("userName", response.user.name);
      }

      // Show success message
      showToast("Login successful! Redirecting...", "success");

      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1000);
    } catch (error) {
      console.error("Login error:", error);
      showToast(
        error.message || "Login failed. Please check your credentials.",
        "error"
      );

      // Re-enable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn.prop("disabled", false).text("Login");

      // Mark fields as invalid
      $("#email, #password").addClass("is-invalid");
    }
  });

  // Clear validation on input
  $("#email, #password").on("input", function () {
    $(this).removeClass("is-invalid");
  });
});
