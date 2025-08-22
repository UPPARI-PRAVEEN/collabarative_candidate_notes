const TOKEN_KEY = "cnmvp_token";
const USER_KEY = "cnmvp_user";

export function saveAuth(token, user) {
  debugger
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
    const v = localStorage.getItem(USER_KEY);
  try { return v ? JSON.parse(v) : null; } catch { return null; }
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
