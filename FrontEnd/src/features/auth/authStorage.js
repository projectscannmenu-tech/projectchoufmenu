const TOKEN_KEY = 'choufmenu-access-token';
const DEMO_USER_KEY = 'choufmenu-demo-user';

export function getAccessToken() {
  return window.localStorage.getItem(TOKEN_KEY)
    || window.sessionStorage.getItem(TOKEN_KEY);
}

export function saveAccessToken(token, rememberMe) {
  clearAccessToken();
  const storage = rememberMe ? window.localStorage : window.sessionStorage;
  storage.setItem(TOKEN_KEY, token);
}

export function clearAccessToken() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
}

export function clearDemoUser() {
  window.localStorage.removeItem(DEMO_USER_KEY);
}
