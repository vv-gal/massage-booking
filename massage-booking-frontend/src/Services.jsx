import { API_BASE_URL } from './utils/apiBase';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Services() {
  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
  });
  const [editingService, setEditingService] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showConfirm, setShowConfirm] = useState({
    add: false,
    edit: false,
    delete: false,
    id: null
  });

  // Загрузка услуг
  const fetchServices = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Вы не авторизованы! Пожалуйста, войдите.');
      return;
    }
    try {
      const response = await axios.get(`${API_BASE_URL}/therapists/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
      setError('Ошибка загрузки услуг');
      setServices([]);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Подтверждение добавления
  const confirmAddService = () => {
    const { name, description, price, duration } = newService;
    if (!name || !description || !price || !duration) {
      setError("Пожалуйста, заполните все обязательные поля!");
      return;
    }
    setShowConfirm({ ...showConfirm, add: true });
  };

  // Добавление новой услуги
  const handleAddService = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError("Вы не авторизованы! Пожалуйста, войдите.");
      return;
    }

    try {
      setLoading(true);
      await axios.post(
        `${API_BASE_URL}/therapists/services`,
        {
          name: newService.name,
          description: newService.description,
          price: newService.price,
          duration: newService.duration,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      await fetchServices();
      setNewService({
        name: '',
        description: '',
        price: '',
        duration: '',
      });
      setError(null);
    } catch (error) {
      console.error("Error adding service:", error);
      setError(error.response?.data?.error || "Ошибка при добавлении услуги");
    } finally {
      setLoading(false);
      setShowConfirm({ ...showConfirm, add: false });
    }
  };

  // Подтверждение редактирования
  const confirmEditService = () => {
    const { name, description, price, duration } = newService;
    if (!name || !description || !price || !duration) {
      setError("Пожалуйста, заполните все обязательные поля!");
      return;
    }
    setShowConfirm({ ...showConfirm, edit: true });
  };

  // Редактирование услуги
  const handleEditService = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError("Вы не авторизованы! Пожалуйста, войдите.");
      return;
    }

    try {
      setLoading(true);
      await axios.put(
        `${API_BASE_URL}/therapists/services/${editingService.id}`,
        {
          name: newService.name,
          description: newService.description,
          price: parseFloat(newService.price),
          duration: parseInt(newService.duration),
        },
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        }
      );
      await fetchServices();
      setEditingService(null);
      setNewService({
        name: '',
        description: '',
        price: '',
        duration: '',
      });
      setError(null);
    } catch (error) {
      console.error("Error updating service:", error);
      setError(error.response?.data?.error || "Ошибка при обновлении услуги");
    } finally {
      setLoading(false);
      setShowConfirm({ ...showConfirm, edit: false });
    }
  };

  // Подтверждение удаления
  const confirmDeleteService = (id) => {
    setShowConfirm({ ...showConfirm, delete: true, id });
  };

  // Удаление услуги
  const handleDeleteService = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Вы не авторизованы! Пожалуйста, войдите.');
      return;
    }
    try {
      setLoading(true);
      await axios.delete(`${API_BASE_URL}/therapists/services/${showConfirm.id}/delete`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchServices();
    } catch (error) {
      console.error('Error deleting service:', error);
      setError('Ошибка при удалении услуги');
    } finally {
      setLoading(false);
      setShowConfirm({ ...showConfirm, delete: false, id: null });
    }
  };

  // Отмена действия
  const cancelAction = () => {
    setShowConfirm({ add: false, edit: false, delete: false, id: null });
  };

  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: '#654321' }}>
      <h2 className="text-3xl text-white font-bold mb-8 text-center">
        {editingService ? 'Редактирование услуги' : 'Мои услуги'}
      </h2>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Модальные окна подтверждения */}
      {showConfirm.add && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Подтверждение добавления</h3>
            <p>Вы уверены, что хотите добавить новую услугу?</p>
            <div className="flex justify-end gap-4 mt-6">
              <button 
                onClick={cancelAction}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Отмена
              </button>
              <button 
                onClick={handleAddService}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                disabled={loading}
              >
                {loading ? 'Добавление...' : 'Добавить'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirm.edit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Подтверждение изменения</h3>
            <p>Вы уверены, что хотите изменить эту услугу?</p>
            <div className="flex justify-end gap-4 mt-6">
              <button 
                onClick={cancelAction}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Отмена
              </button>
              <button 
                onClick={handleEditService}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                disabled={loading}
              >
                {loading ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirm.delete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Подтверждение удаления</h3>
            <p>Вы уверены, что хотите удалить эту услугу? Это действие нельзя отменить.</p>
            <div className="flex justify-end gap-4 mt-6">
              <button 
                onClick={cancelAction}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Отмена
              </button>
              <button 
                onClick={handleDeleteService}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                disabled={loading}
              >
                {loading ? 'Удаление...' : 'Удалить'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Форма для добавления/редактирования */}
      <div className="mb-10 bg-white p-6 rounded-lg shadow-lg">
        <div className="flex flex-wrap gap-4 mb-4">
          <input
            type="text"
            placeholder="Название"
            value={newService.name}
            onChange={(e) => setNewService({ ...newService, name: e.target.value })}
            className="border p-3 rounded-md flex-1 min-w-[200px]"
            disabled={loading}
          />
          <input
            type="text"
            placeholder="Описание"
            value={newService.description}
            onChange={(e) => setNewService({ ...newService, description: e.target.value })}
            className="border p-3 rounded-md flex-1 min-w-[200px]"
            disabled={loading}
          />
          <input
            type="number"
            placeholder="Цена"
            value={newService.price}
            onChange={(e) => setNewService({ ...newService, price: e.target.value })}
            className="border p-3 rounded-md flex-1 min-w-[150px]"
            disabled={loading}
          />
          <input
            type="number"
            placeholder="Продолжительность (мин)"
            value={newService.duration}
            onChange={(e) => setNewService({ ...newService, duration: e.target.value })}
            className="border p-3 rounded-md flex-1 min-w-[200px]"
            disabled={loading}
          />
        </div>
        <button
          onClick={editingService ? confirmEditService : confirmAddService}
          className={`bg-[#D4A373] hover:bg-[#c18e63] text-white font-semibold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 duration-300 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          disabled={loading}
        >
          {loading ? 'Загрузка...' : editingService ? 'Сохранить изменения' : 'Добавить услугу'}
        </button>
      </div>

      {/* Список услуг */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {services.map(service => (
          <div
            key={service.id}
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <h3 className="text-xl font-bold mb-2">{service.name}</h3>
              <p className="text-gray-700 mb-2">{service.description}</p>
              <p className="text-blue-600 font-semibold mb-2">Цена: {service.price} ₽</p>
              {service.address && <p className="text-gray-600 mb-2">Адрес: {service.address}</p>}
              <p className="text-gray-600 mb-4">
                Продолжительность: {service.duration} мин.
              </p>
            </div>
            <div className="flex justify-between mt-4">
              <button
                onClick={() => {
                  if (loading) return;
                  setEditingService(service);
                  setNewService({
                    name: service.name,
                    description: service.description,
                    price: service.price,
                    duration: service.duration,
                  });
                }}
                className={`bg-[#6B8E23] hover:bg-[#556B2F] text-white py-2 px-4 rounded-lg transition-transform transform hover:scale-105 duration-300 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={loading}
              >
                Редактировать
              </button>
              <button
                onClick={() => !loading && confirmDeleteService(service.id)}
                className={`bg-[#B23A48] hover:bg-[#992f3b] text-white py-2 px-4 rounded-lg transition-transform transform hover:scale-105 duration-300 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={loading}
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Services;