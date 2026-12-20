const API_BASE_URL = "http://127.0.0.1:8000/api";

async function apiFetch(endpoint, options = {}) {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  const isAuthEndpoint =
    endpoint === "/login" || endpoint === "/register";

  const token = getToken();

  if (token && !isAuthEndpoint) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let response;

  // Network error handling
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch {
    throw new Error(
      "Cannot connect to the server. Please try again."
    );
  }

  // Parse response
  let data = null;

  if (response.status !== 204) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  // HTTP error handling
  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed (${response.status})`
    );

    error.status = response.status;
    error.errors = data?.errors || {};

    // Invalid or expired token
    if (response.status === 401 && token && !isAuthEndpoint) {
      clearAuth();

      window.location.replace("./login.html");
    }

    throw error;
  }

  if (data === null && response.status !== 204) {
    throw new Error("Invalid server response.");
  }

  return data;
}