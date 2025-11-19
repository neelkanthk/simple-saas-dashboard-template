// reset-password.js - Reset password functionality

$(document).ready(function () {
  // Redirect if already authenticated
  redirectIfAuthenticated();

  // Get reset token from URL
  const urlParams = new URLSearchParams(window.location.search);
  const resetToken = urlParams.get("token");

  if (!resetToken) {
    showToast("Invalid or missing reset token", "error");
    setTimeout(() => {
      window.location.href = "forgot-password.html";
    }, 2000);
    return;
  }

  // Store token in hidden field
  $("#resetToken").val(resetToken);

  // Reset password form submission
  $("#resetPasswordForm").on("submit", async function (e) {
    e.preventDefault();

    // Get form values
    const newPassword = $("#newPassword").val();
    const confirmPassword = $("#confirmPassword").val();
    const token = $("#resetToken").val();

    // Validate form
    if (!validateForm(this)) {
      return;
    }

    // Validate password length
    if (newPassword.length < 8) {
      $("#newPassword").addClass("is-invalid");
      showToast("Password must be at least 8 characters", "error");
      return;
    }

    // Validate passwords match
    if (!passwordsMatch(newPassword, confirmPassword)) {
      $("#confirmPassword").addClass("is-invalid");
      $("#confirmPassword")
        .next(".invalid-feedback")
        .text("Passwords do not match");
      showToast("Passwords do not match", "error");
      return;
    }

    try {
      // Disable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn
        .prop("disabled", true)
        .html(
          '<span class="spinner-border spinner-border-sm me-2"></span>Resetting password...'
        );

      // API Call: POST /auth/reset-password
      await apiRequest(API_ENDPOINTS.resetPassword, "POST", {
        token: token,
        newPassword: newPassword,
      });

      // Show success message
      showToast(
        "Password reset successful! Redirecting to login...",
        "success"
      );

      // Redirect to login page
      setTimeout(() => {
        window.location.href = "index.html";
      }, 2000);
    } catch (error) {
      console.error("Reset password error:", error);
      showToast(
        error.message || "Failed to reset password. The link may have expired.",
        "error"
      );

      // Re-enable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn.prop("disabled", false).text("Reset Password");

      // If token expired, redirect to forgot password
      if (error.message && error.message.toLowerCase().includes("expired")) {
        setTimeout(() => {
          window.location.href = "forgot-password.html";
        }, 3000);
      }
    }
  });

  // Real-time password match validation
  $("#confirmPassword").on("input", function () {
    const newPassword = $("#newPassword").val();
    const confirmPassword = $(this).val();

    if (confirmPassword && !passwordsMatch(newPassword, confirmPassword)) {
      $(this).addClass("is-invalid");
    } else {
      $(this).removeClass("is-invalid");
    }
  });

  // Clear validation on input
  $("#newPassword, #confirmPassword").on("input", function () {
    $(this).removeClass("is-invalid");
  });
});
