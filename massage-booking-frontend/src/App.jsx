import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import HomePage from './HomePage';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import AboutPage from './AboutPage';
import ServicesPage from './ServicesPage';
import ContactsPage from './ContactsPage';
import ClientDashboard from './ClientDashboard';
import MyBookings from "./MyBookings";
import BookingStep1 from "./BookingStep1";
import BookingStep2 from "./BookingStep2";
import BookingStep3 from "./BookingStep3";
import BookingStep4 from "./BookingStep4";
import BookingStep5 from "./BookingStep5";
import BookingSummary from "./BookingSummary";
import TherapistDashboard from './TherapistDashboard';
import UploadCertificate from './UploadCertificate';
import Bookings from './Bookings';
import Services from './Services';
import AdminDashboard from './AdminDashboard';
import ManageUsers from './ManageUsers';
import ManageTherapists from './ManageTherapists';
import ViewBookings from './ViewBookings';
import ViewReviews from './ViewReviews';
import ViewServices from './ViewServices';
import PrivateRoute from './PrivateRoute';

const Router = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter;

const App = () => {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          {/* Основные маршруты */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contacts" element={<ContactsPage />} />

          {/* Защищенные маршруты для клиента */}
          <Route path="/client-dashboard/*" element={<PrivateRoute><ClientDashboard /></PrivateRoute>} />
          <Route path="/" element={<MyBookings />} />
          <Route path="/booking/start" element={<BookingStep1 />} />
          <Route path="/booking/step2" element={<BookingStep2 />} />
          <Route path="/booking/step3" element={<BookingStep3 />} />
          <Route path="/booking/step4" element={<BookingStep4 />} />
          <Route path="/booking/step5" element={<BookingStep5 />} />
          <Route path="/booking/summary" element={<BookingSummary />} />
          <Route path="/therapist-dashboard" element={<PrivateRoute><TherapistDashboard /></PrivateRoute>} />

          {/* Защищенные маршруты для массажиста */}
          <Route path="/therapist-dashboard/*" element={<PrivateRoute><TherapistDashboard /></PrivateRoute>} />
          <Route path="/therapist-dashboard/certificates" element={<PrivateRoute><UploadCertificate /></PrivateRoute>} />
          <Route path="/therapist-dashboard/bookings" element={<PrivateRoute><Bookings /></PrivateRoute>} />
          <Route path="/therapist-dashboard/services" element={<PrivateRoute><Services /></PrivateRoute>} />

          {/* Защищенные маршруты для администратора */}
          <Route path="/admin-dashboard/*" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/manage-users" element={<PrivateRoute><ManageUsers /></PrivateRoute>} />
          <Route path="/admin/manage-therapists" element={<PrivateRoute><ManageTherapists /></PrivateRoute>} />
          <Route path="/admin/view-bookings" element={<PrivateRoute><ViewBookings /></PrivateRoute>} />
          <Route path="/admin/view-reviews" element={<PrivateRoute><ViewReviews /></PrivateRoute>} />
          <Route path="/admin/view-services" element={<PrivateRoute><ViewServices /></PrivateRoute>} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
