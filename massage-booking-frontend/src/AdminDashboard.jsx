import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import ManageUsers from './ManageUsers';
import ManageTherapists from './ManageTherapists';
import ViewBookings from './ViewBookings';
import ViewReviews from './ViewReviews';
import ViewServices from './ViewServices';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Очищаем данные авторизации
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    
    // Перенаправляем на страницу входа
    navigate('/login');
  };

  return (
    <div className="bg-cover bg-center min-h-screen" style={{ backgroundImage: `url('${import.meta.env.BASE_URL}images/admin_background.png')` }}>
      <div className="max-w-6xl mx-auto p-6">
        {/* Шапка с заголовком и кнопкой выхода */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Личный кабинет администратора</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200 flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
            Выйти
          </button>
        </div>

        {/* Навигация с вкладками */}
        <nav className="mb-8 bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4">
          <ul className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <li>
              <Link
                to="/admin/manage-users"
                className="block text-center p-3 text-lg font-semibold text-white hover:bg-white hover:bg-opacity-30 rounded-lg transition duration-200"
              >
                Управление клиентами
              </Link>
            </li>
            <li>
              <Link
                to="/admin/manage-therapists"
                className="block text-center p-3 text-lg font-semibold text-white hover:bg-white hover:bg-opacity-30 rounded-lg transition duration-200"
              >
                Управление массажистами
              </Link>
            </li>
            <li>
              <Link
                to="/admin/view-bookings"
                className="block text-center p-3 text-lg font-semibold text-white hover:bg-white hover:bg-opacity-30 rounded-lg transition duration-200"
              >
                Бронирования
              </Link>
            </li>
            <li>
              <Link
                to="/admin/view-reviews"
                className="block text-center p-3 text-lg font-semibold text-white hover:bg-white hover:bg-opacity-30 rounded-lg transition duration-200"
              >
                Отзывы
              </Link>
            </li>
            <li>
              <Link
                to="/admin/view-services"
                className="block text-center p-3 text-lg font-semibold text-white hover:bg-white hover:bg-opacity-30 rounded-lg transition duration-200"
              >
                Услуги
              </Link>
            </li>
          </ul>
        </nav>

        {/* Контент страниц */}
        <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-6">
          <Routes>
            <Route path="/admin/manage-users" element={<ManageUsers />} />
            <Route path="/admin/manage-therapists" element={<ManageTherapists />} />
            <Route path="/admin/view-bookings" element={<ViewBookings />} />
            <Route path="/admin/view-reviews" element={<ViewReviews />} />
            <Route path="/admin/view-services" element={<ViewServices />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;