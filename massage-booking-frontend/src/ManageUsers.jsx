import { API_BASE_URL } from './utils/apiBase';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const deleteUser = async (userId) => {
    // Добавляем подтверждение перед удалением
    const isConfirmed = window.confirm(`Вы уверены, что хотите удалить пользователя с ID ${userId}?`);
    if (!isConfirmed) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
      setError('');
      alert('Пользователь успешно удален.');
    } catch (err) {
      console.error('Ошибка при удалении пользователя:', err);
      setError('Не удалось удалить пользователя.');
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(response.data);
      } catch (err) {
        console.error('Ошибка при получении списка пользователей:', err);
        setError('Не удалось загрузить пользователей.');
      }
    };

    fetchUsers();
  }, []);

  if (error) {
    return <div className="text-white text-center">{error}</div>;
  }

  return (
    <div className="bg-[#654321] min-h-screen text-white p-6">
      <h2 className="text-3xl font-bold text-center mb-8">Управление клиентами</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-[#D2B48C] text-black rounded-lg shadow-xl">
          <thead>
            <tr className="text-left text-lg bg-[#a67b5b]">
              <th className="p-4">ID</th>
              <th className="p-4">Имя</th>
              <th className="p-4">Email</th>
              <th className="p-4">Действия</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-t border-[#a67b5b] hover:bg-[#e6c8a4] transition-colors">
                <td className="p-4">{user.id}</td>
                <td className="p-4">{user.name}</td>
                <td className="p-4">{user.email}</td>
                <td className="p-4">
                  <button
                    onClick={() => deleteUser(user.id)}
                    className="bg-[#8B0000] text-white px-3 py-1 rounded-md hover:bg-[#660000] transition-colors"
                  >
                    🗑️ Удалить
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

export default ManageUsers;