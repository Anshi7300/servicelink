import axios from "axios";

// Local: "/api" (Vite proxy). Deployed: set VITE_API_URL=https://your-backend.onrender.com
const base = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : "/api";
const api = axios.create({ baseURL: base, withCredentials: true }); // withCredentials sends the JWT cookie

export default api;
