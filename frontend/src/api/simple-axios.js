import axios from "axios";

// Simple axios instance for location endpoints
const simpleAxios = axios.create({
  baseURL: "http://localhost:8000/api1",
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  }
});

// No interceptors - just simple requests
export default simpleAxios;
