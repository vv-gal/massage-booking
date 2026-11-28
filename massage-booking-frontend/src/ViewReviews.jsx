import { API_BASE_URL } from './utils/apiBase';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ViewReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [clients, setClients] = useState({});
  const [services, setServices] = useState({});
  const [therapists, setTherapists] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');

        const [reviewsRes, clientsRes, servicesRes, therapistsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/admin/reviews`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_BASE_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_BASE_URL}/admin/services`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_BASE_URL}/admin/therapists`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const clientNames = clientsRes.data.reduce((acc, client) => {
          acc[client.id] = client.name;
          return acc;
        }, {});

        const serviceNames = servicesRes.data.reduce((acc, service) => {
          acc[service.id] = service.name;
          return acc;
        }, {});

        const therapistNames = therapistsRes.data.reduce((acc, therapist) => {
          acc[therapist.id] = therapist.name;
          return acc;
        }, {});

        setReviews(reviewsRes.data);
        setClients(clientNames);
        setServices(serviceNames);
        setTherapists(therapistNames);
      } catch (err) {
        console.error('Ошибка при загрузке данных:', err);
        setError('Не удалось загрузить отзывы.');
      }
    };

    fetchData();
  }, []);

  const handleDeleteReview = async (reviewId) => {
    // Добавляем подтверждение перед удалением
    const isConfirmed = window.confirm('Вы уверены, что хотите удалить этот отзыв?');
    if (!isConfirmed) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/admin/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReviews(reviews.filter(review => review.id !== reviewId));
      setError('');
    } catch (err) {
      console.error('Ошибка при удалении отзыва:', err);
      setError('Не удалось удалить отзыв.');
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'text-green-600 font-semibold';
    if (rating >= 3) return 'text-yellow-600 font-semibold';
    return 'text-red-600 font-semibold';
  };

  if (error) {
    return <div className="text-white text-center">{error}</div>;
  }

  return (
    <div className="bg-[#654321] min-h-screen text-white p-6">
      <h2 className="text-3xl font-bold text-center mb-8">Просмотр отзывов</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-[#D2B48C] text-black rounded-lg shadow-xl">
          <thead>
            <tr className="text-left text-lg bg-[#a67b5b]">
              <th className="p-4">ID</th>
              <th className="p-4">Клиент</th>
              <th className="p-4">Массажист</th>
              <th className="p-4">Комментарий</th>
              <th className="p-4">Оценка</th>
              <th className="p-4">Действия</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((review) => (
              <tr key={review.id} className="border-t border-[#a67b5b] hover:bg-[#e6c8a4] transition-colors">
                <td className="p-4">{review.id}</td>
                <td className="p-4">{clients[review.client_id] || 'Неизвестный клиент'}</td>
                <td className="p-4">{therapists[review.therapist_id] || 'Неизвестный массажист'}</td>
                <td className="p-4">"{review.comment}"</td>
                <td className={`p-4 ${getRatingColor(review.rating)}`}>{review.rating} / 5</td>
                <td className="p-4">
                  <button
                    onClick={() => handleDeleteReview(review.id)}
                    className="bg-red-500 hover:bg-red-700 text-white py-1 px-3 rounded"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewReviews;