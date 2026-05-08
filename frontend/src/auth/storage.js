const KEY = "ahamlife_access_token";

export function getStoredToken() {
  return localStorage.getItem(KEY);
}

export function setStoredToken(token) {
  localStorage.setItem(KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(KEY);
}
