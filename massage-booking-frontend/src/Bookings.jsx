import { API_BASE_URL } from './utils/apiBase';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [services, setServices] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        // Получаем только необходимые данные
        const [bookingsRes, reviewsRes, servicesRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/therapists/bookings`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/therapists/reviews`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/therapists/services`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        setBookings(bookingsRes.data);
        setReviews(reviewsRes.data);

        // Создаем маппинг услуг
        const servicesMap = {};
        servicesRes.data.forEach(service => {
          servicesMap[service.id] = service.name;
        });
        setServices(servicesMap);

      } catch (error) {
        console.error('Ошибка при получении данных:', error);
      }
    };

    fetchData();
  }, []);

  const handleConfirm = async (bookingId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${API_BASE_URL}/therapists/bookings/${bookingId}/confirm`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(bookings.map(booking => 
        booking.id === bookingId ? { ...booking, status: 'confirmed' } : booking
      ));
    } catch (err) {
      console.error('Ошибка при подтверждении:', err);
    }
  };

  const handleCancel = async (bookingId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${API_BASE_URL}/therapists/bookings/${bookingId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(bookings.map(booking => 
        booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking
      ));
    } catch (err) {
      console.error('Ошибка при отмене:', err);
    }
  };

  const getServiceName = (serviceId) => {
    return services[serviceId] || `Услуга ${serviceId}`;
  };

  const translateStatus = (status) => {
    switch (status) {
      case 'pending':
        return 'Ожидает подтверждения';
      case 'confirmed':
        return 'Подтверждено';
      case 'cancelled':
        return 'Отменено';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#654321]">
      <div className="max-w-6xl w-full p-6 rounded-lg shadow-md bg-[#654321]">
        <h2 className="text-3xl font-semibold mb-8 text-center text-white">Мой кабинет</h2>

        <div className="flex space-x-6">
          {/* Бронирования */}
          <div className="w-1/2 space-y-6">
            <h3 className="text-xl font-semibold text-white mb-4">Бронирования</h3>
            {bookings.length === 0 ? (
              <p className="text-gray-300">Нет бронирований</p>
            ) : (
              bookings.map((booking, index) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="border p-4 rounded-lg shadow-sm bg-white"
                >
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <p className="text-lg font-semibold text-gray-800">
                        Клиент: {`Клиент ${booking.client_id}`}
                      </p>
                      <p className="text-sm text-gray-600">
                        Услуга: {getServiceName(booking.service_id)}
                      </p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      booking.status === 'pending'
                        ? 'bg-yellow-200 text-yellow-800'
                        : booking.status === 'confirmed'
                        ? 'bg-green-200 text-green-800'
                        : 'bg-red-200 text-red-800'
                    }`}>
                      {translateStatus(booking.status)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Дата: {new Date(booking.date_time).toLocaleString()}
                  </p>

                  {booking.status === 'pending' && (
                    <div className="flex space-x-4 mt-4">
                      <button
                        onClick={() => handleConfirm(booking.id)}
                        className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                      >
                        Подтвердить
                      </button>
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                      >
                        Отменить
                      </button>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>

          {/* Отзывы */}
          <div className="w-1/2 space-y-6">
            <h3 className="text-xl font-semibold text-white mb-4">Отзывы</h3>
            {reviews.length === 0 ? (
              <p className="text-gray-300">Отзывов пока нет</p>
            ) : (
              reviews.map((review, idx) => (
                <div key={idx} className="bg-white p-4 rounded-lg shadow">
                  <p className="text-lg font-semibold text-gray-800">
                    {`Клиент ${review.client_id}`}
                  </p>
                  <p className="text-gray-600 my-2">{review.comment}</p>
                  <div className="flex items-center">
                    <span className="text-yellow-500 mr-1">★</span>
                    <span className="text-gray-700">{review.rating}/5</span>
                    <span className="text-xs text-gray-400 ml-auto">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Bookings;