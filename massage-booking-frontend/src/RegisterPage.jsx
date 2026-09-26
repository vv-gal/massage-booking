import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { fetchData } from "/src/utils/api";
import { message } from "antd";

const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    try {
      // 1. Регистрация пользователя
      await fetchData("/auth/register", "POST", {
        email,
        password,
        name
      });
  
      // 2. Автоматический вход после регистрации
      const { access_token, role } = await fetchData("/auth/login", "POST", { 
        email, 
        password 
      });
  
      if (!access_token) {
        throw new Error("Регистрация прошла успешно, но вход не удался");
      }
  
      // Сохраняем данные аутентификации
      localStorage.setItem("token", access_token);
      localStorage.setItem("role", role);
  
      message.success("Регистрация и вход выполнены успешно!");
      navigate("/client-dashboard");
  
    } catch (error) {
      console.error("Ошибка регистрации:", error);
      const errorMsg = error.response?.data?.error || 
                      error.response?.data?.message || 
                      error.message || 
                      "Ошибка регистрации";
      setError(errorMsg);
      message.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "#654321" }}>
      <div className="p-8 rounded-2xl shadow-lg max-w-md w-full relative" style={{ backgroundColor: "#D2B48C" }}>
        {/* Кнопка возврата на главную */}
        <Link 
          to="/" 
          className="absolute top-4 left-4 text-[#5C4033] hover:text-[#4A3229] font-semibold"
        >
          ← На главную
        </Link>
        
        <h2 className="text-3xl font-bold mb-4 text-white text-center drop-shadow">
          Запишитесь на процедуру
        </h2>
        <p className="text-white mb-6 text-center drop-shadow">
          Ощутите профессиональный подход наших специалистов!
        </p>
        
        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="text"
            placeholder="Имя"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            className="w-full px-4 py-2 rounded-xl border focus:outline-none"
          />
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
            minLength={6}
            className="w-full px-4 py-2 rounded-xl border focus:outline-none"
          />
          <button
            type="submit"
            className="w-full bg-[#4C8C4A] hover:bg-[#3a6f38] text-white font-semibold py-2 px-4 rounded-xl transition"
            disabled={isLoading}
          >
            {isLoading ? "Регистрация..." : "Зарегистрироваться"}
          </button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-white">
            Уже зарегистрированы?{" "}
            <Link 
              to="/login" 
              className="text-[#5C4033] hover:text-[#4A3229] font-semibold"
            >
              Войти
            </Link>
          </p>
        </div>

        {error && (
          <p className="mt-4 text-red-700 text-center font-medium">{error}</p>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;