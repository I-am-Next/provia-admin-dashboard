import axios from "axios";

import { API_CONFIG } from "@/api/axios/api-config";
import { configureAxiosInterceptors } from "@/api/axios/api-interceptors";

export const axiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    ...API_CONFIG.headers,
  },
});

configureAxiosInterceptors(axiosInstance);
