import request from "./client";
import { USE_MOCK } from "./config";

const TOKEN_KEY = "mindwell_token"; // same key client.js already reads for every other API call
const MOCK_USER_KEY = "mindwell_mock_user";

const MOCK_LATENCY_MS = 300;
const delay = (v) => new Promise((resolve) => setTimeout(() => resolve(v), MOCK_LATENCY_MS));

function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(MOCK_USER_KEY);
}

export function hasStoredToken() {
  return Boolean(localStorage.getItem(TOKEN_KEY));
}

// ===================== SIGNUP / LOGIN / LOGOUT / ME =====================

export async function signup({ name, email, password, role = "Student" }) {
  if (USE_MOCK) {
    const user = { id: Date.now(), name, email, role };
    saveSession("mock-token", user);
    return delay({ token: "mock-token", user });
  }
  const data = await request("/auth/signup", { method: "POST", body: { name, email, password, role } });
  saveSession(data.token, data.user);
  return data;
}

export async function login({ email, password }) {
  if (USE_MOCK) {
    // Any password "works" in mock mode — there's no real account store.
    const user = { id: 1, name: email.split("@")[0], email, role: "Student" };
    saveSession("mock-token", user);
    return delay({ token: "mock-token", user });
  }
  const data = await request("/auth/login", { method: "POST", body: { email, password } });
  saveSession(data.token, data.user);
  return data;
}

export async function logout() {
  if (!USE_MOCK) {
    try {
      await request("/auth/logout", { method: "POST" });
    } catch {
      // even if the server call fails, still clear the local session below
    }
  }
  clearSession();
}

// Called on app load to restore a session from a saved token.
// Returns the user object, or null if there's no valid session.
export async function getCurrentUser() {
  if (!hasStoredToken()) return null;

  if (USE_MOCK) {
    const stored = localStorage.getItem(MOCK_USER_KEY);
    return delay(stored ? JSON.parse(stored) : null);
  }

  try {
    return await request("/auth/me");
  } catch {
    clearSession(); // saved token is stale/invalid — drop it so we don't loop
    return null;
  }
}
