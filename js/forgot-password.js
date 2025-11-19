// forgot-password.js - Forgot password functionality

$(document).ready(function () {
  // Redirect if already authenticated
  redirectIfAuthenticated();

  // Forgot password form submission
  $("#forgotPasswordForm").on("submit", async function (e) {
    e.preventDefault();

    // Get form values
    const email = $("#email").val().trim();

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
          '<span class="spinner-border spinner-border-sm me-2"></span>Sending...'
        );

      // API Call: POST /auth/forgot-password
      await apiRequest(API_ENDPOINTS.forgotPassword, "POST", {
        email: email,
      });

      // Show success message
      showToast("Password reset link has been sent to your email!", "success");

      // Clear form
      $("#forgotPasswordForm")[0].reset();

      // Show additional info
      setTimeout(() => {
        showToast(
          "Please check your email and follow the instructions to reset your password",
          "info"
        );
      }, 3000);

      // Re-enable submit button
      submitBtn.prop("disabled", false).text("Send Reset Link");
    } catch (error) {
      console.error("Forgot password error:", error);
      showToast(
        error.message || "Failed to send reset link. Please try again.",
        "error"
      );

      // Re-enable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn.prop("disabled", false).text("Send Reset Link");
    }
  });

  // Clear validation on input
  $("#email").on("input", function () {
    $(this).removeClass("is-invalid");
  });
});
