import axios from "axios";

// Detect API URL based on current origin (for Cloudflare Tunnel)
const getApiUrl = () => {
  // Use environment variable if set (for Docker builds)
  // Set REACT_APP_API_URL in docker-compose.yml for production
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }

  // If running in browser, detect origin dynamically
  if (typeof window !== "undefined") {
    const origin = window.location.origin;
    const hostname = window.location.hostname;
    
    // Cloudflare Tunnel detection - works for any HTTPS domain
    // This handles grocery.technavi.dev and other Cloudflare Tunnel domains
    if (origin.startsWith("https://")) {
      // If backend is on same domain with /api path (e.g., grocery.technavi.dev/api)
      // Use /api path relative to current origin
      // NOTE: If your tunnel has backend on different subdomain (e.g., api.domain.com),
      // set REACT_APP_API_URL environment variable instead
      return `${origin}/api`;
    }
    
    // For local development over HTTP
    if (origin.startsWith("http://")) {
      // If accessing via local network IP (not localhost)
      if (hostname !== "localhost" && hostname !== "127.0.0.1") {
        return `http://${hostname}:5000/api`;
      }
      return "http://localhost:5000/api";
    }
  }

  // Fallback to localhost for SSR or default
  return "http://localhost:5000/api";
};

const api = axios.create({
  baseURL: getApiUrl(),
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem("user");
    if (user) {
      try {
        const userData = JSON.parse(user);
        if (userData.token) {
          config.headers.Authorization = `Bearer ${userData.token}`;
        }
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
