import axios from "axios";
import { getToken, clearToken } from "../utils/tokenStorage";

export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:3000/api";

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 30_000
});

const cacheTtlMs = 10_000;
const responseCache = new Map<
  string,
  { ts: number; status: number; statusText: string; headers: any; data: any }
>();

const buildCacheKey = (config: any) => {
  const base = config.baseURL ?? "";
  const url = config.url ?? "";
  const params = config.params ? JSON.stringify(config.params) : "";
  return `${base}|${url}|${params}`;
};

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  const method = String(config.method ?? "get").toLowerCase();
  const bypass = Boolean((config.headers as any)?.["x-cache-bypass"]);
  if (method === "get" && !bypass) {
    const key = buildCacheKey(config);
    const hit = responseCache.get(key);
    if (hit && Date.now() - hit.ts <= cacheTtlMs) {
      const adapter = async () => ({
        data: hit.data,
        status: hit.status,
        statusText: hit.statusText,
        headers: hit.headers,
        config,
        request: { fromCache: true }
      });
      config.adapter = adapter;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => {
    const method = String(res.config.method ?? "get").toLowerCase();
    if (method === "get") {
      const key = buildCacheKey(res.config);
      responseCache.set(key, {
        ts: Date.now(),
        status: res.status,
        statusText: res.statusText,
        headers: res.headers,
        data: res.data
      });
    } else {
      responseCache.clear();
    }
    return res;
  },
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      clearToken();
    }
    return Promise.reject(error);
  }
);
