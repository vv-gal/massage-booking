import { API_BASE_URL } from './apiBase';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json', // Явно указываем Content-Type
  },
});

// Интерцептор для автоматической авторизации
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchData = async (endpoint, method = "GET", body = null) => {
  try {
    const response = await api({
      method,
      url: endpoint,
      data: body, // Axios автоматически сериализует JSON
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      window.location.href = '/login';
    }
    console.error('API request failed:', error);
    throw error;
  }
};

// Проверка аутентификации пользователя
export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  if (!token) return false;

  try {
    const { exp } = jwtDecode(token);
    return Date.now() < exp * 1000;  // Проверка срока действия токена
  } catch (error) {
    console.error('Invalid token:', error);
    return false;
  }
};

// Получение роли пользователя
export const getUserRole = () => {
  return localStorage.getItem('role');
};

// Получение данных текущего пользователя
export const getCurrentUser = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    return jwtDecode(token);
  } catch (error) {
    console.error('Token decode error:', error);
    return null;
  }
};