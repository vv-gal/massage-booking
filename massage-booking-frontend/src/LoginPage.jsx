import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { fetchData } from "/src/utils/api";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const { access_token, role, user_id } = await fetchData("/auth/login", "POST", { email, password });
  
      if (!access_token) {
        throw new Error('Authentication token missing in response');
      }
  
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', role); // Сохраняем роль
      localStorage.setItem('user_id', user_id); 
  
      // Перенаправление по роли
      const redirectPath = {
        client: '/client-dashboard',
        therapist: '/therapist-dashboard',
        admin: '/admin-dashboard'
      }[role] || '/'; // Используем role из ответа
  
      navigate(redirectPath);
  
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "#654321" }}>
      <div className="p-8 rounded-2xl shadow-lg max-w-md w-full" style={{ backgroundColor: "#D2B48C" }}>
        <h2 className="text-3xl font-bold mb-4 text-white drop-shadow text-center">
          Добро пожаловать!
        </h2>
        <p className="text-white mb-6 text-center drop-shadow">
          Пожалуйста, введите свои данные для входа в систему.
        </p>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl border focus:outline-none"
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-xl border focus:outline-none"
          />
          <button
            type="submit"
            className="w-full bg-[#5C4033] hover:bg-[#4A3229] text-white font-semibold py-2 px-4 rounded-xl transition"
            disabled={isLoading}
          >
            {isLoading ? "Вход..." : "Войти"}
          </button>
        </form>
        {error && (
          <p className="mt-4 text-red-700 text-center font-medium">{error}</p>
        )}
        <div className="mt-4 text-center">
          <Link
            to="/"
            className="bg-[#4C8C4A] hover:bg-[#3a6f38] text-white font-semibold py-2 px-4 rounded-xl transition"
          >
            Вернуться на главную
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;