// src/PrivateRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

// Функция для проверки, авторизован ли пользователь
const isAuthenticated = () => {
  return localStorage.getItem("token") !== null; // Проверяем наличие токена
};

const PrivateRoute = ({ children }) => {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;
