import axios from "axios";
import { API_URL } from "./config";
import { queryClient, SESSION_KEY } from "./queryClient";

const http = axios.create({
  baseURL: API_URL + "/",
  headers: {
    "Content-type": "application/json",
  },
  withCredentials: true,
});

// Serwer sam odnawia sesję, więc 401 oznacza, że trzeba zalogować się ponownie.
http.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && error.config?.url !== "/login") {
    queryClient.setQueryData(SESSION_KEY, null);
  }
  return Promise.reject(error);
});

export default http;
