import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function BookingsSection() {
  const { currentUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await fetch('/api/therapists/bookings', {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      const data = await response.json();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      await fetch(`/api/therapists/bookings/${bookingId}/${status}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`,
          'Content-Type': 'application/json'
        }
      });
      fetchBookings();
    } catch (error) {
      console.error('Error updating booking:', error);
    }
  };

  const filteredBookings = filter === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === filter);

  return (
    <div className="bookings-section">
      <h2>Мои бронирования</h2>
      
      <div className="booking-filters">
        <button onClick={() => setFilter('all')}>Все</button>
        <button onClick={() => setFilter('pending')}>Ожидающие</button>
        <button onClick={() => setFilter('confirmed')}>Подтвержденные</button>
        <button onClick={() => setFilter('cancelled')}>Отмененные</button>
      </div>

      <div className="bookings-list">
        {filteredBookings.map(booking => (
          <div key={booking.id} className="booking-item">
            <h3>{booking.service_name}</h3>
            <p>Клиент: {booking.client_name}</p>
            <p>Дата: {new Date(booking.date_time).toLocaleString()}</p>
            <p>Статус: {booking.status}</p>
            
            {booking.status === 'pending' && (
              <div className="booking-actions">
                <button onClick={() => updateBookingStatus(booking.id, 'confirmed')}>
                  Подтвердить
                </button>
                <button onClick={() => updateBookingStatus(booking.id, 'cancelled')}>
                  Отменить
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}