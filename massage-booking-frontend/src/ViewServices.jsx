import { API_BASE_URL } from './utils/apiBase';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ViewServices = () => {
  const [services, setServices] = useState([]);
  const [therapists, setTherapists] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');

        const [servicesRes, therapistsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/admin/services`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_BASE_URL}/admin/therapists`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setServices(servicesRes.data);

        const therapistMap = therapistsRes.data.reduce((acc, therapist) => {
          acc[therapist.id] = therapist.name;
          return acc;
        }, {});

        setTherapists(therapistMap);
      } catch (err) {
        console.error('Ошибка при загрузке услуг или массажистов:', err);
        setError('Не удалось загрузить данные.');
      }
    };

    fetchData();
  }, []);

  if (error) {
    return <div className="text-white text-center">{error}</div>;
  }

  return (
    <div className="bg-[#654321] min-h-screen text-white p-6">
      <h2 className="text-3xl font-bold text-center mb-8">Просмотр услуг</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-[#D2B48C] text-black rounded-lg shadow-xl">
          <thead>
            <tr className="text-left text-lg bg-[#a67b5b]">
              <th className="p-4">ID</th>
              <th className="p-4">Название</th>
              <th className="p-4">Цена (₽)</th>
              <th className="p-4">Массажист</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id} className="border-t border-[#a67b5b] hover:bg-[#e6c8a4] transition-colors">
                <td className="p-4">{service.id}</td>
                <td className="p-4">{service.name}</td>
                <td className="p-4">{service.price}</td>
                <td className="p-4">{therapists[service.therapist_id] || 'Неизвестно'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewServices;
