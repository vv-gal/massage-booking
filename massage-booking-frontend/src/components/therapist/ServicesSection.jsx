import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function ServicesSection() {
  const { currentUser } = useAuth();
  const [services, setServices] = useState([]);
  const [serviceData, setServiceData] = useState({
    name: '',
    description: '',
    price: 0
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/therapists/services', {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      const data = await response.json();
      setServices(data);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setServiceData(prev => ({
      ...prev,
      [name]: name === 'price' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const url = editingId 
      ? `/api/therapists/services/${editingId}`
      : '/api/therapists/services';
    
    const method = editingId ? 'PUT' : 'POST';

    try {
      await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(serviceData)
      });
      
      fetchServices();
      setServiceData({ name: '', description: '', price: 0 });
      setEditingId(null);
    } catch (error) {
      console.error('Error saving service:', error);
    }
  };

  const handleEdit = (service) => {
    setServiceData({
      name: service.name,
      description: service.description,
      price: service.price
    });
    setEditingId(service.id);
  };

  const handleDelete = async (serviceId) => {
    try {
      await fetch(`/api/therapists/services/${serviceId}/delete`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      fetchServices();
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  };

  return (
    <div className="services-section">
      <h2>Мои услуги</h2>
      
      <form onSubmit={handleSubmit} className="service-form">
        <input
          name="name"
          value={serviceData.name}
          onChange={handleInputChange}
          placeholder="Название услуги"
          required
        />
        <textarea
          name="description"
          value={serviceData.description}
          onChange={handleInputChange}
          placeholder="Описание"
          required
        />
        <input
          type="number"
          name="price"
          value={serviceData.price}
          onChange={handleInputChange}
          placeholder="Цена"
          required
        />
        <button type="submit">
          {editingId ? 'Обновить услугу' : 'Добавить услугу'}
        </button>
        {editingId && (
          <button type="button" onClick={() => {
            setServiceData({ name: '', description: '', price: 0 });
            setEditingId(null);
          }}>
            Отменить
          </button>
        )}
      </form>

      <div className="services-list">
        {services.map(service => (
          <div key={service.id} className="service-item">
            <h3>{service.name}</h3>
            <p>{service.description}</p>
            <p>Цена: {service.price} руб.</p>
            
            <div className="service-actions">
              <button onClick={() => handleEdit(service)}>Редактировать</button>
              <button onClick={() => handleDelete(service.id)}>Удалить</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}