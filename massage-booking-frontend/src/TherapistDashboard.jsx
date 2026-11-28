import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import UploadCertificate from './UploadCertificate';
import Bookings from './Bookings';
import Services from './Services';
import { Button, message } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';

function TherapistDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    // Очищаем данные аутентификации
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    
    // Показываем сообщение о выходе
    message.success('Вы успешно вышли из системы');
    
    // Перенаправляем на страницу входа
    navigate('/login');
  };

  const getLinkClass = (path) => {
    return location.pathname === path
      ? 'text-black bg-blue-300 p-2 rounded-md' // Активная вкладка
      : 'text-black hover:bg-gray-100 p-2 rounded-md'; // Неактивная вкладка
  };

  return (
    <div 
      className="p-4 min-h-screen bg-cover bg-center" 
      style={{ backgroundImage: `url('${import.meta.env.BASE_URL}images/backgraund.jpg')` }}
    >
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-white drop-shadow-lg">Личный кабинет массажиста</h1>
        <Button
          onClick={handleLogout}
          icon={<LogoutOutlined />}
          className="flex items-center bg-transparent text-white border-white hover:bg-white hover:text-black"
        >
          Выйти
        </Button>
      </div>

      <nav className="mb-4 space-x-4">
        <Link to="/therapist-dashboard/certificates" className={getLinkClass('/therapist-dashboard/certificates')}>
          Добавить сертификат
        </Link>
        <Link to="/therapist-dashboard/bookings" className={getLinkClass('/therapist-dashboard/bookings')}>
          Мои бронирования
        </Link>
        <Link to="/therapist-dashboard/services" className={getLinkClass('/therapist-dashboard/services')}>
          Услуги
        </Link>
      </nav>

      <Routes>
        <Route path="/therapist-dashboard/certificates" element={<UploadCertificate />} />
        <Route path="/therapist-dashboard/bookings" element={<Bookings />} />
        <Route path="/therapist-dashboard/services" element={<Services />} />
      </Routes>
    </div>
  );
}

export default TherapistDashboard;