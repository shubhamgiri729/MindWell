// Base URL for the Django API. Set VITE_API_BASE_URL in a .env file once
// there's a real backend to point at; defaults to a sensible local value.
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

// The starter accounts/ app (backend/accounts) uses DRF's built-in
// TokenAuthentication, which requires the header to say "Token <key>",
// NOT "Bearer <key>" — Bearer is the convention for JWTs, which this
// project isn't using. If a real auth system later replaces accounts/
// with something JWT-based, switch this prefix back to "Bearer".
function getAuthToken() {
  return localStorage.getItem("mindwell_token");
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export default async function request(path, { method = "GET", body } = {}) {
  const token = getAuthToken();

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    // empty/non-JSON body is fine for some responses
  }

  if (!res.ok) {
    const message = data?.detail || data?.error || `Request to ${path} failed (${res.status})`;
    throw new ApiError(message, res.status);
  }

  return data;
}