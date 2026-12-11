
import Axios, { isAxiosError } from "axios";

const axios = Axios.create({
  baseURL: `${import.meta.env.VITE_DEVE_URL}/`,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the admin token to every request.
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isAxiosError(error)) {
      console.error(
        "API error:",
        error.response?.data || error.message
      );
    } else {
      console.error("Unknown error:", error);
    }

    return Promise.reject(error);
  }
);

export default axios;
