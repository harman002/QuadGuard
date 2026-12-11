import axios from "axios";

// Backend base URL from the build environment (Netlify env var / .env.local). No hard-coded hosts.
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
if (!BASE) console.error("VITE_API_URL is not set. Copy .env.example to .env.local or set it in Netlify.");

export const TOKEN_KEY = "quadguardToken";
export const USER_KEY = "quadguardUser";

// Render's free plan sleeps when idle and needs up to ~60 s to wake up, so wait long enough.
const api = axios.create({ baseURL: `${BASE}/api`, timeout: 90000 });

// Start waking the backend as soon as the app opens (e.g. on the login page). Errors are ignored.
export function wakeUp() {
  return api.get("/health").catch(() => {});
}

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired or invalid login: clear it and tell the app to show the login page.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes("/auth/login")) {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event("quadguard:logout"));
    }
    return Promise.reject(err);
  }
);

export function errorMessage(err) {
  if (err?.response) return err.response.data?.message || `Request failed (${err.response.status})`;
  if (err?.code === "ECONNABORTED") return "The QuadGuard server is still waking up. Please try again in a moment.";
  return "Cannot reach the QuadGuard API. If it was idle it may be waking up; please try again in a minute.";
}

const enc = encodeURIComponent;

export async function login(username, password) {
  const { data } = await api.post("/auth/login", { username, password });
  sessionStorage.setItem(TOKEN_KEY, data.token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

export function logout() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function savedUser() {
  try {
    const user = JSON.parse(sessionStorage.getItem(USER_KEY) || "null");
    return user && sessionStorage.getItem(TOKEN_KEY) ? user : null;
  } catch {
    return null;
  }
}

export const getRuns = async () => (await api.get("/runs")).data.runs;
export const getInsights = async (runId) => (await api.get(`/runs/${enc(runId)}/insights`)).data;
export const getInspections = async (runId) => (await api.get(`/runs/${enc(runId)}/inspections`)).data.inspections;
export const getAlerts = async (runId) => (await api.get(`/runs/${enc(runId)}/alerts`)).data.alerts;
export const updateAlert = async (runId, seq, alert, status) =>
  (await api.patch(`/runs/${enc(runId)}/alerts/${seq}/${enc(alert)}`, { status })).data.alert;

export async function downloadReport(runId) {
  const { data } = await api.get(`/runs/${enc(runId)}/report.pdf`, { responseType: "blob" });
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `quadguard-${runId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default api;
