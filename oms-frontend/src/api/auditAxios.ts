import axios from "axios";

const auditApi = axios.create({
  baseURL: import.meta.env.VITE_AUDIT_URL ?? "",
  headers: { "Content-Type": "application/json" },
});

auditApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default auditApi;
