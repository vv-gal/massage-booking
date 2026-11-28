import React from "react";
import { Link } from "react-router-dom";

const HomePage = () => {
  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center px-4 relative"
      style={{
        backgroundImage: `url('${import.meta.env.BASE_URL}images/backgraund.jpg')`,
      }}
    >
      {/* Добавляем навигацию в правом верхнем углу */}
      <div className="absolute top-4 right-4 flex space-x-4">
        <Link
          to="/about"
          className="bg-[#5C4033] hover:bg-[#4A3229] text-white font-semibold py-2 px-4 rounded-xl transition"
        >
          О нас
        </Link>
        <Link
          to="/services"
          className="bg-[#5C4033] hover:bg-[#4A3229] text-white font-semibold py-2 px-4 rounded-xl transition"
        >
          Наши услуги
        </Link>
        <Link
          to="/contacts"
          className="bg-[#5C4033] hover:bg-[#4A3229] text-white font-semibold py-2 px-4 rounded-xl transition"
        >
          Контакты
        </Link>
      </div>

      <div
        className="p-8 rounded-2xl shadow-lg max-w-xl text-center"
        style={{ backgroundColor: "#D2B48C" }}
      >
        <h1 className="text-4xl font-bold mb-4 text-white drop-shadow">
          Добро пожаловать в систему массажа
        </h1>
        <p className="text-lg mb-6 text-white drop-shadow">
          Информационная система для поиска и бронирования услуг массажа — удобная платформа, объединяющая клиентов, массажистов и администраторов. Найдите подходящего специалиста, запишитесь на сеанс и управляйте бронированиями в несколько кликов.
        </p>
        <div className="space-x-4">
          <Link
            to="/login"
            className="bg-[#5C4033] hover:bg-[#4A3229] text-white font-semibold py-2 px-4 rounded-xl transition"
          >
            Войти
          </Link>
          <Link
            to="/register"
            className="bg-[#4C8C4A] hover:bg-[#3a6f38] text-white font-semibold py-2 px-4 rounded-xl transition"
          >
            Зарегистрироваться
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;