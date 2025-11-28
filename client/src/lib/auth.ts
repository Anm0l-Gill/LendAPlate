const ACCESS_KEY = "lap_access";
const REFRESH_KEY = "lap_refresh";
const USER_KEY = "lap_user";

export function saveAuth(access: string, refresh: string, user: any) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}
export function getToken() {
  return localStorage.getItem('access') ?? null;
}
export function getUser(): any | null {
  const raw = localStorage.getItem(USER_KEY);
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export function clearToken() {
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
}