// dashboard.js - Dashboard page functionality

$(document).ready(function () {
  // Check authentication
  requireAuth();

  // Load dashboard data
  loadDashboardData();

  // Load user info
  loadUserInfo();
});

async function loadDashboardData() {
  try {
    // Load API keys count
    await loadApiKeysCount();

    // Load usage statistics
    await loadUsageStats();
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    showToast("Failed to load dashboard data", "error");
  }
}

async function loadApiKeysCount() {
  try {
    // API Call: GET /api-keys/list
    const response = await apiRequest(API_ENDPOINTS.getApiKeys, "GET");

    // Update API keys count
    const apiKeyCount = response.apiKeys ? response.apiKeys.length : 0;
    $("#apiKeyCount").text(apiKeyCount);
  } catch (error) {
    console.error("Error loading API keys count:", error);
    $("#apiKeyCount").text("Error");
  }
}

async function loadUsageStats() {
  try {
    // API Call: GET /usage/statistics
    const response = await apiRequest(API_ENDPOINTS.getUsage, "GET");

    // Calculate usage percentage
    const totalQuota = response.totalQuota || 0;
    const usedQuota = response.usedQuota || 0;
    const usagePercent =
      totalQuota > 0 ? Math.round((usedQuota / totalQuota) * 100) : 0;

    // Update usage percentage
    $("#usagePercent").text(usagePercent + "%");
  } catch (error) {
    console.error("Error loading usage stats:", error);
    $("#usagePercent").text("Error");
  }
}
