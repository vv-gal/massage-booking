import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchBookings();
  }, [navigate]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/clients/bookings`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        credentials: "include",
        mode: "cors"
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }

        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message ||
          errorData.detail ||
          `Не удалось загрузить записи (ошибка ${response.status})`
        );
      }

      const data = await response.json();
      setBookings(data);
    } catch (error) {
      setError(error.message);
      if (error.message.includes("401")) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return "Дата не указана";
    try {
      const date = new Date(dateTimeString);
      return date.toLocaleString("ru-RU", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return dateTimeString;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const translateStatus = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "✅ Подтверждено";
      case "pending":
        return "⏳ Ожидает подтверждения";
      case "cancelled":
        return "❌ Отменено";
      case "completed":
        return "Завершено";
      default:
        return status || "Неизвестный статус";
    }
  };

  const getServiceEmoji = (serviceName) => {
    const emojiMap = {
      "массаж спины": "💆‍♂️",
      "расслабляющий": "😌",
      "спортивный": "🏋️",
      "антицеллюлитный": "👙",
      "тайский": "🇹🇭",
      "лечебный": "🏥",
      "ароматерапия": "🌸"
    };

    if (!serviceName) return "✨";
    const name = serviceName.toLowerCase();
    for (const [key, emoji] of Object.entries(emojiMap)) {
      if (name.includes(key)) return emoji;
    }
    return "✨";
  };

  return (
    <div className="px-4 py-8 bg-[#654321] min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-[#D2B48C]">Мои записи</h2>
        <button
          onClick={() => navigate("/booking/start")}
          className="bg-[#D2B48C] hover:bg-amber-200 text-[#654321] px-6 py-2 rounded-lg transition-colors font-medium flex items-center"
        >
          ✨ Записаться на сеанс
        </button>
      </div>

      {error && (
        <div className="flex justify-center mb-6">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-2xl w-full text-center">
            <strong>Ошибка:</strong> {error}
            <button
              onClick={fetchBookings}
              className="ml-4 text-red-800 underline"
            >
              Повторить
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D2B48C]"></div>
          <span className="ml-4 text-[#D2B48C]">Загрузка записей...</span>
        </div>
      ) : bookings?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-[#D2B48C] rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-[#654321]"
            >
              <div className="p-6 h-full flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-[#654321]">
                    {getServiceEmoji(booking.service_name)} {booking.service_name || "Массаж"}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                      booking.status
                    )}`}
                  >
                    {translateStatus(booking.status)}
                  </span>
                </div>

                <div className="mb-4 flex-grow">
                  <p className="text-[#654321] mb-4 italic">
                    "{booking.service_description || "Описание недоступно"}"
                  </p>

                  <div className="space-y-3">
                    <div>
                      <span className="text-sm font-medium text-[#654321]">📅 Дата и время: </span>
                      <span className="text-[#654321]">{formatDateTime(booking.date_time)}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-[#654321]">⏱ Длительность: </span>
                      <span className="text-[#654321]">{booking.duration || 60} мин.</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-[#654321]">👐 Массажист: </span>
                      <span className="text-[#654321]">{booking.therapist_name || "Не указан"}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-[#654321]">💆‍♀️ Масло: </span>
                      <span className="text-[#654321]">{booking.oil_name || "Не указано"}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-[#654321]/30">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-sm font-medium text-[#654321]">💳 Стоимость: </span>
                      <span className="text-lg font-semibold text-[#654321]">
                        {booking.service_price ? `${booking.service_price} ₽` : "Не указана"}
                      </span>
                    </div>
                    <div className="text-sm text-[#654321]">
                      📍 {booking.service_address || "Адрес не указан"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#D2B48C] rounded-xl shadow-md p-8 text-center border border-[#654321] max-w-2xl mx-auto">
          <p className="text-[#654321] text-lg mb-4">У вас пока нет запланированных сеансов</p>
          <p className="text-[#654321] mb-6">Самое время записаться на первый!</p>
          <button
            onClick={() => navigate("/booking/start")}
            className="bg-[#654321] hover:bg-[#543210] text-[#D2B48C] px-6 py-3 rounded-lg transition-colors font-medium text-lg"
          >
            🧖‍♀️ Записаться сейчас
          </button>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
