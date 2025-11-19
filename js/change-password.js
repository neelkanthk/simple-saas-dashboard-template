// change-password.js - Change password functionality

$(document).ready(function () {
  // Check authentication
  requireAuth();

  // Load user info
  loadUserInfo();

  // Change password form submission
  $("#changePasswordForm").on("submit", async function (e) {
    e.preventDefault();

    // Get form values
    const currentPassword = $("#currentPassword").val();
    const newPassword = $("#newPassword").val();
    const confirmNewPassword = $("#confirmNewPassword").val();

    // Validate form
    if (!validateForm(this)) {
      return;
    }

    // Validate new password length
    if (newPassword.length < 8) {
      $("#newPassword").addClass("is-invalid");
      showToast("New password must be at least 8 characters", "error");
      return;
    }

    // Validate passwords match
    if (!passwordsMatch(newPassword, confirmNewPassword)) {
      $("#confirmNewPassword").addClass("is-invalid");
      $("#confirmNewPassword")
        .next(".invalid-feedback")
        .text("Passwords do not match");
      showToast("New passwords do not match", "error");
      return;
    }

    // Check if new password is same as current
    if (currentPassword === newPassword) {
      $("#newPassword").addClass("is-invalid");
      showToast(
        "New password must be different from current password",
        "error"
      );
      return;
    }

    try {
      // Disable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn
        .prop("disabled", true)
        .html(
          '<span class="spinner-border spinner-border-sm me-2"></span>Changing password...'
        );

      // API Call: POST /auth/change-password
      await apiRequest(API_ENDPOINTS.changePassword, "POST", {
        currentPassword: currentPassword,
        newPassword: newPassword,
      });

      // Show success message
      showToast("Password changed successfully! Logging out...", "success");

      // Clear session and redirect to login
      setTimeout(() => {
        sessionStorage.clear();
        window.location.href = "index.html";
      }, 2000);
    } catch (error) {
      console.error("Change password error:", error);
      showToast(
        error.message ||
          "Failed to change password. Please check your current password.",
        "error"
      );

      // Re-enable submit button
      const submitBtn = $(this).find('button[type="submit"]');
      submitBtn.prop("disabled", false).text("Change Password");

      // Mark current password as invalid
      $("#currentPassword").addClass("is-invalid");
    }
  });

  // Real-time password match validation
  $("#confirmNewPassword").on("input", function () {
    const newPassword = $("#newPassword").val();
    const confirmNewPassword = $(this).val();

    if (
      confirmNewPassword &&
      !passwordsMatch(newPassword, confirmNewPassword)
    ) {
      $(this).addClass("is-invalid");
    } else {
      $(this).removeClass("is-invalid");
    }
  });

  // Clear validation on input
  $("#currentPassword, #newPassword, #confirmNewPassword").on(
    "input",
    function () {
      $(this).removeClass("is-invalid");
    }
  );
});
