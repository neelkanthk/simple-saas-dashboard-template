// api-keys.js - API Keys management functionality

let apiKeys = [];
let keyToDelete = null;

$(document).ready(function () {
  // Check authentication
  requireAuth();

  // Load user info
  loadUserInfo();

  // Load API keys
  loadApiKeys();

  // Create API key button
  $("#createKeyBtn").on("click", createApiKey);

  // Handle create key form submission with Enter key
  $("#createKeyForm").on("submit", function (e) {
    e.preventDefault();
    createApiKey();
  });
});

async function loadApiKeys() {
  try {
    $("#apiKeysList").html(`
            <div class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2 text-muted">Loading API keys...</p>
            </div>
        `);

    // API Call: GET /api-keys/list
    const response = await apiRequest(API_ENDPOINTS.getApiKeys, "GET");

    apiKeys = response.apiKeys || [];

    if (apiKeys.length === 0) {
      $("#apiKeysList").html(`
                <div class="text-center py-5">
                    <h5 class="text-muted">No API keys found</h5>
                    <p class="text-muted">Create your first API key to get started</p>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#createKeyModal">
                        Create API Key
                    </button>
                </div>
            `);
      return;
    }

    renderApiKeys();
  } catch (error) {
    console.error("Error loading API keys:", error);
    $("#apiKeysList").html(`
            <div class="text-center py-5">
                <p class="text-danger">Failed to load API keys</p>
                <button class="btn btn-primary" onclick="loadApiKeys()">Retry</button>
            </div>
        `);
    showToast("Failed to load API keys", "error");
  }
}

function renderApiKeys() {
  let html = "";

  apiKeys.forEach((key, index) => {
    html += `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="row align-items-center">
                        <div class="col-md-8">
                            <h5 class="card-title mb-2">${escapeHtml(
                              key.name || "Unnamed Key"
                            )}</h5>
                            ${
                              key.description
                                ? `<p class="card-text text-muted mb-2">${escapeHtml(
                                    key.description
                                  )}</p>`
                                : ""
                            }
                            <div class="d-flex align-items-center gap-2">
                                <code class="bg-light p-2 rounded api-key-display" id="apiKey-${index}">
                                    ${key.key || "XXXX-XXXX-XXXX-XXXX"}
                                </code>
                                <button class="btn btn-sm btn-outline-secondary toggle-key" data-index="${index}">
                                    <span class="toggle-text">Hide</span>
                                </button>
                                <button class="btn btn-sm btn-outline-primary copy-key" data-key="${
                                  key.key
                                }">
                                    Copy
                                </button>
                            </div>
                            <small class="text-muted d-block mt-2">
                                Created: ${formatDate(key.createdAt)}
                                ${
                                  key.lastUsed
                                    ? ` | Last used: ${formatDate(
                                        key.lastUsed
                                      )}`
                                    : ""
                                }
                            </small>
                        </div>
                        <div class="col-md-4 text-md-end mt-3 mt-md-0">
                            <span class="badge bg-success me-2">Active</span>
                            <button class="btn btn-sm btn-danger delete-key" data-id="${
                              key.id
                            }" data-name="${escapeHtml(key.name)}">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
  });

  $("#apiKeysList").html(html);

  // Attach event handlers
  attachKeyEventHandlers();
}

function attachKeyEventHandlers() {
  // Toggle key visibility
  $(".toggle-key").on("click", function () {
    const index = $(this).data("index");
    const keyElement = $(`#apiKey-${index}`);
    const toggleText = $(this).find(".toggle-text");
    const key = apiKeys[index].key;

    if (toggleText.text() === "Hide") {
      keyElement.text("••••••••••••••••");
      toggleText.text("Show");
    } else {
      keyElement.text(key);
      toggleText.text("Hide");
    }
  });

  // Copy key to clipboard
  $(".copy-key").on("click", function () {
    const key = $(this).data("key");
    copyToClipboard(key);
  });

  // Delete key
  $(".delete-key").on("click", function () {
    keyToDelete = {
      id: $(this).data("id"),
      name: $(this).data("name"),
    };
    $("#deleteKeyName").text(keyToDelete.name);
    const deleteModal = new bootstrap.Modal(
      document.getElementById("deleteKeyModal")
    );
    deleteModal.show();
  });

  // Confirm delete
  $("#confirmDeleteBtn").off("click").on("click", deleteApiKey);
}

async function createApiKey() {
  const keyName = $("#keyName").val().trim();
  const keyDescription = $("#keyDescription").val().trim();

  if (!keyName) {
    $("#keyName").addClass("is-invalid");
    showToast("Please enter a key name", "error");
    return;
  }

  try {
    // Disable button
    $("#createKeyBtn")
      .prop("disabled", true)
      .html(
        '<span class="spinner-border spinner-border-sm me-2"></span>Creating...'
      );

    // API Call: POST /api-keys/create
    const response = await apiRequest(API_ENDPOINTS.createApiKey, "POST", {
      name: keyName,
      description: keyDescription,
    });

    showToast("API key created successfully!", "success");

    // Close modal
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("createKeyModal")
    );
    modal.hide();

    // Reset form
    $("#createKeyForm")[0].reset();
    $("#keyName").removeClass("is-invalid");

    // Reload keys
    await loadApiKeys();
  } catch (error) {
    console.error("Error creating API key:", error);
    showToast(error.message || "Failed to create API key", "error");
  } finally {
    $("#createKeyBtn").prop("disabled", false).text("Create Key");
  }
}

async function deleteApiKey() {
  if (!keyToDelete) return;

  try {
    // Disable button
    $("#confirmDeleteBtn")
      .prop("disabled", true)
      .html(
        '<span class="spinner-border spinner-border-sm me-2"></span>Deleting...'
      );

    // API Call: DELETE /api-keys/delete
    await apiRequest(API_ENDPOINTS.deleteApiKey, "DELETE", {
      id: keyToDelete.id,
    });

    showToast("API key deleted successfully", "success");

    // Close modal
    const modal = bootstrap.Modal.getInstance(
      document.getElementById("deleteKeyModal")
    );
    modal.hide();

    // Reset
    keyToDelete = null;

    // Reload keys
    await loadApiKeys();
  } catch (error) {
    console.error("Error deleting API key:", error);
    showToast(error.message || "Failed to delete API key", "error");
  } finally {
    $("#confirmDeleteBtn").prop("disabled", false).text("Delete");
  }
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
