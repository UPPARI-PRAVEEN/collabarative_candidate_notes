import axios from "axios";
import { getToken, logout } from "../state/authStorage";

const api = axios.create({
  baseURL:  "http://localhost:5000/api",
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      logout();
      // hard redirect guards against stale protected state
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
