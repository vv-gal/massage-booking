import { API_BASE_URL } from './utils/apiBase';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ViewBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [clients, setClients] = useState({});
  const [services, setServices] = useState({});
  const [therapists, setTherapists] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        const [bookingsRes, clientRes, servicesRes, therapistsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/admin/bookings`, {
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
          })
        ]);

        const clientNames = clientRes.data.reduce((acc, client) => {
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

        setClients(clientNames);
        setServices(serviceNames);
        setTherapists(therapistNames);
        setBookings(bookingsRes.data);
      } catch (err) {
        console.error('Ошибка при получении данных:', err);
        setError('Не удалось загрузить данные.');
      }
    };

    fetchData();
  }, []);

  const handleDeleteBooking = async (bookingId) => {
    const isConfirmed = window.confirm('Вы уверены, что хотите удалить это бронирование?');
    if (!isConfirmed) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/admin/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(bookings.filter(booking => booking.id !== bookingId));
      setError('');
    } catch (err) {
      console.error('Ошибка при удалении бронирования:', err);
      setError('Не удалось удалить бронирование.');
    }
  };

  const translateStatus = (status) => {
    const statusMap = {
      'pending': 'Ожидание',
      'confirmed': 'Подтверждено',
      'completed': 'Завершено',
      'cancelled': 'Отменено'
    };
    return statusMap[status] || status;
  };

  if (error) {
    return <div className="text-white text-center">{error}</div>;
  }

  return (
    <div className="bg-[#654321] min-h-screen text-white p-6">
      <h2 className="text-3xl font-bold text-center mb-8">Просмотр бронирований</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-[#D2B48C] text-black rounded-lg shadow-xl">
          <thead>
            <tr className="text-left text-lg bg-[#a67b5b]">
              <th className="p-4">ID</th>
              <th className="p-4">Клиент</th>
              <th className="p-4">Массажист</th>
              <th className="p-4">Услуга</th>
              <th className="p-4">Статус</th>
              <th className="p-4">Дата</th>
              <th className="p-4">Действия</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id} className="border-t border-[#a67b5b] hover:bg-[#e6c8a4] transition-colors">
                <td className="p-4">{booking.id}</td>
                <td className="p-4">{clients[booking.client_id] || 'Неизвестно'}</td>
                <td className="p-4">{therapists[booking.therapist_id] || 'Неизвестно'}</td>
                <td className="p-4">{services[booking.service_id] || 'Неизвестно'}</td>
                <td className="p-4">{translateStatus(booking.status)}</td>
                <td className="p-4">{new Date(booking.date_time).toLocaleString()}</td>
                <td className="p-4">
                  <button
                    onClick={() => handleDeleteBooking(booking.id)}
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

export default ViewBookings;