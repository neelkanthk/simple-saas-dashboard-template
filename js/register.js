// register.js - Registration page functionality

$(document).ready(function () {
  // Redirect if already authenticated
  redirectIfAuthenticated();

  // Registration form submission
  $("#registerForm").on("submit", async function (e) {
    e.preventDefault();

    // Get form values
    const fullName = $("#fullName").val().trim();
    const email = $("#email").val().trim();
    const password = $("#password").val();
    const confirmPassword = $("#confirmPassword").val();
    const termsAccepted = $("#terms").is(":checked");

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

    // Validate passwords match
    if (!passwordsMatch(password, confirmPassword)) {
      $("#confirmPassword").addClass("is-invalid");
      $("#confirmPassword")
        .next(".invalid-feedback")
        .text("Passwords do not match");
      showToast("Passwords do not match", "error");
      return;
    }

    // Validate password length
    if (password.length < 8) {
      $("#password").addClass("is-invalid");
      showToast("Password must be at least 8 characters", "error");
      return;
    }

    // Validate terms acceptance
    if (!termsAccepted) {
      $("#terms").addClass("is-invalid");
      showToast("You must agree to the terms and conditions", "error");
      return;
    }

    try {
      // Disable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn
        .prop("disabled", true)
        .html(
          '<span class="spinner-border spinner-border-sm me-2"></span>Creating account...'
        );

      // API Call: POST /auth/register
      const response = await apiRequest(API_ENDPOINTS.register, "POST", {
        name: fullName,
        email: email,
        password: password,
      });

      // Show success message
      showToast("Registration successful! Redirecting to login...", "success");

      // Redirect to login page
      setTimeout(() => {
        window.location.href = "index.html";
      }, 2000);
    } catch (error) {
      console.error("Registration error:", error);
      showToast(
        error.message || "Registration failed. Please try again.",
        "error"
      );

      // Re-enable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn.prop("disabled", false).text("Register");
    }
  });

  // Real-time password match validation
  $("#confirmPassword").on("input", function () {
    const password = $("#password").val();
    const confirmPassword = $(this).val();

    if (confirmPassword && !passwordsMatch(password, confirmPassword)) {
      $(this).addClass("is-invalid");
    } else {
      $(this).removeClass("is-invalid");
    }
  });

  // Clear validation on input
  $("#fullName, #email, #password, #confirmPassword").on("input", function () {
    $(this).removeClass("is-invalid");
  });

  $("#terms").on("change", function () {
    $(this).removeClass("is-invalid");
  });
});
