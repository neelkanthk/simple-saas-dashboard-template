// usage.js - API Usage monitoring functionality

$(document).ready(function () {
  // Check authentication
  requireAuth();

  // Load user info
  loadUserInfo();

  // Load usage statistics
  loadUsageStatistics();
});

async function loadUsageStatistics() {
  try {
    // API Call: GET /usage/statistics
    const response = await apiRequest(API_ENDPOINTS.getUsage, "GET");

    // Extract data
    const totalQuota = response.totalQuota || 0;
    const usedQuota = response.usedQuota || 0;
    const remainingQuota = totalQuota - usedQuota;
    const usagePercent =
      totalQuota > 0 ? Math.round((usedQuota / totalQuota) * 100) : 0;

    // Update summary cards
    $("#totalQuota").text(totalQuota.toLocaleString());
    $("#usedQuota").text(usedQuota.toLocaleString());
    $("#remainingQuota").text(remainingQuota.toLocaleString());
    $("#usagePercentage").text(usagePercent + "%");

    // Update progress bar
    updateProgressBar(usagePercent);

    // Update usage message
    updateUsageMessage(usagePercent, remainingQuota);

    // Load API key usage details
    if (response.apiKeyUsage) {
      renderApiKeyUsage(response.apiKeyUsage);
    } else {
      // If no detailed data, load API keys and show basic info
      await loadApiKeysUsage();
    }
  } catch (error) {
    console.error("Error loading usage statistics:", error);
    showToast("Failed to load usage statistics", "error");

    // Show error in table
    $("#usageTableBody").html(`
            <tr>
                <td colspan="5" class="text-center text-danger">Failed to load usage data</td>
            </tr>
        `);
  }
}

function updateProgressBar(percent) {
  const progressBar = $("#usageProgressBar");
  const progressText = $("#usageProgressText");

  progressBar.css("width", percent + "%");
  progressBar.attr("aria-valuenow", percent);
  progressText.text(percent + "%");

  // Change color based on usage
  progressBar.removeClass("bg-success bg-warning bg-danger");

  if (percent < 50) {
    progressBar.addClass("bg-success");
  } else if (percent < 80) {
    progressBar.addClass("bg-warning");
  } else {
    progressBar.addClass("bg-danger");
  }
}

function updateUsageMessage(percent, remaining) {
  const alertBox = $("#usageAlert");
  const messageSpan = $("#usageMessage");

  alertBox.removeClass("alert-info alert-warning alert-danger");

  if (percent < 50) {
    alertBox.addClass("alert-info");
    messageSpan.text(
      `You have used ${percent}% of your quota. ${remaining.toLocaleString()} calls remaining.`
    );
  } else if (percent < 80) {
    alertBox.addClass("alert-warning");
    messageSpan.text(
      `You have used ${percent}% of your quota. Please monitor your usage. ${remaining.toLocaleString()} calls remaining.`
    );
  } else if (percent < 100) {
    alertBox.addClass("alert-danger");
    messageSpan.text(
      `Warning: You have used ${percent}% of your quota. Only ${remaining.toLocaleString()} calls remaining!`
    );
  } else {
    alertBox.addClass("alert-danger");
    messageSpan.text(
      "You have reached your quota limit. Please upgrade your plan or wait for quota reset."
    );
  }
}

async function loadApiKeysUsage() {
  try {
    // API Call: GET /api-keys/list to get all keys
    const response = await apiRequest(API_ENDPOINTS.getApiKeys, "GET");

    const apiKeys = response.apiKeys || [];

    if (apiKeys.length === 0) {
      $("#usageTableBody").html(`
                <tr>
                    <td colspan="5" class="text-center text-muted">No API keys found</td>
                </tr>
            `);
      return;
    }

    renderApiKeyUsage(apiKeys);
  } catch (error) {
    console.error("Error loading API keys usage:", error);
  }
}

function renderApiKeyUsage(apiKeys) {
  let html = "";

  if (apiKeys.length === 0) {
    html = `
            <tr>
                <td colspan="5" class="text-center text-muted">No usage data available</td>
            </tr>
        `;
  } else {
    apiKeys.forEach((key) => {
      const callsMade = key.callsMade || 0;
      const lastUsed = key.lastUsed ? formatDate(key.lastUsed) : "Never";
      const status = key.active
        ? '<span class="badge bg-success">Active</span>'
        : '<span class="badge bg-secondary">Inactive</span>';
      const maskedKey = maskApiKey(key.key);

      html += `
                <tr>
                    <td><strong>${escapeHtml(
                      key.name || "Unnamed Key"
                    )}</strong></td>
                    <td><code>${maskedKey}</code></td>
                    <td><strong>${callsMade.toLocaleString()}</strong></td>
                    <td>${lastUsed}</td>
                    <td>${status}</td>
                </tr>
            `;
    });
  }

  $("#usageTableBody").html(html);
}

// Mask API key for display
function maskApiKey(key) {
  if (!key || key.length < 16) return "••••••••••••••••";
  // Show first 4 and last 4 characters
  return key.substring(0, 4) + "••••••••" + key.substring(key.length - 4);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}
