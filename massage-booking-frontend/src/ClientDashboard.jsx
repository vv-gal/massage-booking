import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import BookingsTab from "./MyBookings";
import TherapistsTab from "./TherapistsTab";
import ReviewsTab from "./ReviewsTab";
import { Button, message } from "antd";
import { LogoutOutlined } from "@ant-design/icons";

const ClientDashboard = () => {
  const [activeTab, setActiveTab] = useState("bookings");
  const navigate = useNavigate();

  const handleLogout = () => {
    // Очищаем данные аутентификации
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    
    // Показываем сообщение о выходе
    message.success("Вы успешно вышли из системы");
    
    // Перенаправляем на страницу входа
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#654321] p-6 text-gray-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-center text-amber-100">Личный кабинет</h1>
          <Button
            onClick={handleLogout}
            icon={<LogoutOutlined />}
            className="bg-amber-900 text-amber-100 hover:bg-amber-800 border-none"
          >
            Выйти
          </Button>
        </div>

        {/* Вкладки */}
        <div className="flex space-x-2 mb-8">
          <button
            onClick={() => setActiveTab("bookings")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "bookings"
                ? "bg-[#D2B48C] text-[#654321] font-bold shadow-md"
                : "bg-amber-900 text-amber-100 hover:bg-amber-800"
            }`}
          >
            Мои бронирования
          </button>
          <button
            onClick={() => setActiveTab("therapists")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "therapists"
                ? "bg-[#D2B48C] text-[#654321] font-bold shadow-md"
                : "bg-amber-900 text-amber-100 hover:bg-amber-800"
            }`}
          >
            Массажисты
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "reviews"
                ? "bg-[#D2B48C] text-[#654321] font-bold shadow-md"
                : "bg-amber-900 text-amber-100 hover:bg-amber-800"
            }`}
          >
            Отзывы
          </button>
        </div>

        {/* Контент вкладок */}
        <div className="bg-[#D2B48C] rounded-lg p-6 shadow-lg">
          {activeTab === "bookings" && <BookingsTab />}
          {activeTab === "therapists" && <TherapistsTab />}
          {activeTab === "reviews" && <ReviewsTab />}
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;