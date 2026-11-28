import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect } from 'react';
import { Card, Tabs, Spin, Alert, Empty } from 'antd';
import { StarFilled, StarOutlined, UserOutlined } from '@ant-design/icons';

const ReviewsTab = () => {
  const [reviews, setReviews] = useState({
    client: [],
    all: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('client');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        const [clientRes, allRes] = await Promise.all([
          fetch(`${API_BASE_URL}/clients/reviews`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/clients/all-reviews`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (!clientRes.ok || !allRes.ok) {
          throw new Error('Ошибка загрузки отзывов');
        }

        const clientData = await clientRes.json();
        const allData = await allRes.json();

        setReviews({
          client: clientData.reviews || [],
          all: allData.reviews || []
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'Дата не указана';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('ru-RU');
    } catch {
      return 'Дата не указана';
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const normalizedRating = Math.min(5, Math.max(0, Number(rating) || 0));
    
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= normalizedRating ? (
          <StarFilled key={i} className="text-yellow-400" />
        ) : (
          <StarOutlined key={i} className="text-yellow-400 opacity-50" />
        )
      );
    }
    
    return <div className="flex mb-2">{stars}</div>;
  };

  const renderReview = (review) => (
    <Card 
      key={review.id}
      className="mb-4 bg-[#654321] border-[#D2B48C]"
    >
      <div className="flex items-center mb-3">
        <div className="w-8 h-8 rounded-full bg-[#D2B48C] flex items-center justify-center mr-3">
          <UserOutlined className="text-[#654321]" />
        </div>
        <div>
          <div className="font-medium text-white">{review.client_name || 'Аноним'}</div>
          <div className="text-[#D2B48C] text-xs">
            {formatDate(review.created_at)}
          </div>
        </div>
      </div>

      {renderStars(review.rating)}

      <div className="mb-2">
        <span className="font-medium text-[#D2B48C]">Услуга: </span>
        <span className="text-white">{review.service_name || 'Не указана'}</span>
      </div>

      <div>
        <span className="font-medium text-[#D2B48C]">Комментарий: </span>
        <span className="text-white">{review.comment || 'Нет комментария'}</span>
      </div>
    </Card>
  );

  const tabItems = [
    {
      key: 'client',
      label: 'Мои отзывы',
      children: loading ? (
        <Spin className="my-8" />
      ) : reviews.client.length > 0 ? (
        reviews.client.map(renderReview)
      ) : (
        <Empty description="У вас пока нет отзывов" />
      )
    },
    {
      key: 'all',
      label: 'Все отзывы',
      children: loading ? (
        <Spin className="my-8" />
      ) : reviews.all.length > 0 ? (
        reviews.all.map(renderReview)
      ) : (
        <Empty description="В системе пока нет отзывов" />
      )
    }
  ];

  return (
    <div className="p-6 bg-[#654321] min-h-screen">
      <h1 className="text-2xl font-bold text-white mb-6">Отзывы</h1>
      
      {error && (
        <Alert
          message="Ошибка"
          description={error}
          type="error"
          closable
          className="mb-6"
        />
      )}

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems}
        tabBarStyle={{ color: 'white' }}
      />
    </div>
  );
};

export default ReviewsTab;