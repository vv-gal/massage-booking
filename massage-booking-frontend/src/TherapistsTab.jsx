import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect } from 'react';
import { Card, Avatar, Rate, Tag, Spin, Alert, Tabs, Modal, Input, Button, message, Image } from 'antd';
import { UserOutlined, StarFilled, FileTextOutlined, FilePdfOutlined, FileImageOutlined } from '@ant-design/icons';

const { Meta } = Card;
const { TextArea } = Input;

const TherapistsTab = () => {
  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedTherapist, setSelectedTherapist] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [totalReviewsCount, setTotalReviewsCount] = useState(0);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [certificatePreview, setCertificatePreview] = useState({
    open: false,
    url: '',
    title: ''
  });

  const [searchQuery, setSearchQuery] = useState(''); // State for search query

  useEffect(() => {
    fetchTherapists();
  }, []);

  const fetchTherapists = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/clients/therapists`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setTherapists(data || []);
    } catch (error) {
      setError('Ошибка соединения с сервером');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async (therapistId) => {
    try {
      setReviewsLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/clients/therapists/${therapistId}/reviews`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      const data = await response.json();
      setReviews(data.reviews || []);
      setTotalReviewsCount(data.total_reviews || 0);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      message.error('Не удалось загрузить отзывы');
    } finally {
      setReviewsLoading(false);
    }
  };

  const submitReview = async () => {
    if (!newReview.comment.trim()) {
      message.error('Пожалуйста, напишите отзыв');
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/clients/therapists/${selectedTherapist.id}/reviews`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({
            rating: newReview.rating,
            comment: newReview.comment
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit review');
      }

      message.success('Отзыв успешно добавлен');
      setNewReview({ rating: 5, comment: '' });
      fetchReviews(selectedTherapist.id);
    } catch (error) {
      console.error('Error submitting review:', error);
      message.error(error.message || 'Ошибка при отправке отзыва');
    }
  };

  const showTherapistDetails = (therapist) => {
    setSelectedTherapist(therapist);
    setIsModalOpen(true);
    fetchReviews(therapist.id);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setSelectedTherapist(null);
    setReviews([]);
    setTotalReviewsCount(0);
    setNewReview({ rating: 5, comment: '' });
  };

  const extractFilename = (filepath) => {
    if (!filepath) return '';
    return filepath.replace(/\\/g, '/').split('/').pop();
  };

  const handleCertificatePreview = (filepath) => {
    const filename = extractFilename(filepath);
    if (!filename) {
      message.warning('Сертификат не найден');
      return;
    }

    const certUrl = `${API_BASE_URL}/certificates/${encodeURIComponent(filename)}`;
    const fileExtension = filename.split('.').pop().toLowerCase();
    const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(fileExtension);

    if (isImage) {
      setCertificatePreview({
        open: true,
        url: certUrl,
        title: filename.split('.')[0]
      });
    } else {
      window.open(certUrl, '_blank');
    }
  };

  const handleCertificateClose = () => {
    setCertificatePreview({
      open: false,
      url: '',
      title: ''
    });
  };

  const renderSpecializations = (specializations) => {
    if (!specializations || specializations.length === 0) {
      return (
        <Tag className="bg-[#D2B48C] text-[#654321] border border-[#654321] mb-2">
          Нет специализаций
        </Tag>
      );
    }
    return specializations.map((spec, index) => (
      <Tag 
        key={`spec-${index}`} 
        className="bg-[#D2B48C] text-[#654321] border border-[#654321] mb-2 mr-2"
      >
        {spec}
      </Tag>
    ));
  };

  const renderCertificates = (certificates) => {
    if (!certificates || certificates.length === 0) {
      return (
        <Tag className="bg-[#D2B48C] text-[#654321] border border-[#654321] mb-2">
          Нет сертификатов
        </Tag>
      );
    }

    return certificates.map((cert, index) => {
      const filename = extractFilename(cert) || `Сертификат ${index + 1}`;
      const fileExtension = filename.split('.').pop().toLowerCase();
      const isPdf = fileExtension === 'pdf';
      const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(fileExtension);
      const icon = isPdf ? <FilePdfOutlined /> : <FileImageOutlined />;
      const color = isPdf ? 'red' : 'green';

      return (
        <Tag 
          key={`cert-${index}`}
          icon={icon}
          color={color}
          onClick={() => handleCertificatePreview(cert)}
          className="cursor-pointer mb-2 mr-2 flex items-center gap-1"
        >
          {filename}
        </Tag>
      );
    });
  };

  const renderReviews = () => {
    if (reviewsLoading) {
      return (
        <div className="flex justify-center items-center p-6">
          <Spin size="large" />
        </div>
      );
    }

    return (
      <div className="max-h-[500px] overflow-y-auto p-2">
        {reviews && reviews.length > 0 ? (
          reviews.map((review) => (
            <div 
              key={`review-${review.id}`} 
              className="bg-[#D2B48C] bg-opacity-80 rounded-lg p-4 mb-4 border border-[#654321]"
            >
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Rate 
                  disabled 
                  value={review.rating} 
                  className="[&>.ant-rate-star-full]:text-[#FFD700] [&>.ant-rate-star-zero]:text-[#FFD700]/30" 
                />
                <span className="font-bold text-[#654321]">
                  {review.client_name || 'Аноним'}
                </span>
                <span className="text-gray-600 text-sm">
                  {new Date(review.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
              <div className="text-[#654321]">{review.comment}</div>
            </div>
          ))
        ) : (
          <p className="text-[#654321] text-center p-6">Пока нет отзывов</p>
        )}

        <div className="bg-[#D2B48C] bg-opacity-80 rounded-lg p-4 mt-6 border border-[#654321]">
          <h3 className="text-[#654321] font-bold mb-4">Оставить отзыв</h3>
          <div className="mb-4">
            <Rate 
              value={newReview.rating} 
              onChange={(value) => setNewReview({...newReview, rating: value})}
              className="[&>.ant-rate-star-full]:text-[#FFD700] [&>.ant-rate-star-zero]:text-[#FFD700]/30"
            />
          </div>
          <TextArea
            rows={4}
            value={newReview.comment}
            onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
            placeholder="Напишите ваш отзыв..."
            className="border border-[#654321] rounded"
          />
          <Button 
            type="primary" 
            onClick={submitReview}
            className="bg-[#654321] hover:bg-[#543210] border-[#654321] mt-4 font-bold"
          >
            Отправить отзыв
          </Button>
        </div>
      </div>
    );
  };

  const filteredTherapists = () => {
    let filtered = therapists;

    if (searchQuery) {
      filtered = therapists.filter(therapist => 
        therapist.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    switch (activeTab) {
      case 'top':
        return [...filtered].sort((a, b) => b.rating - a.rating).slice(0, 5);
      default:
        return filtered;
    }
  };

  const tabItems = [
    {
      key: 'all',
      label: 'Все массажисты',
    },
    {
      key: 'top',
      label: 'Лучшие по рейтингу',
    }
  ];

  const modalTabItems = [
    {
      key: '1',
      label: (
        <span className="flex items-center gap-1">
          <FileTextOutlined />
          Информация
        </span>
      ),
      children: (
        <>
          <div className="mb-6">
            <h3 className="text-[#654321] font-bold mb-2">Специализации</h3>
            {selectedTherapist && renderSpecializations(selectedTherapist.specializations)}
          </div>
          <div>
            <h3 className="text-[#654321] font-bold mb-2">Сертификаты</h3>
            {selectedTherapist && renderCertificates(selectedTherapist.certificates)}
            <p className="text-[#654321] text-sm mt-2">
              Нажмите на сертификат для просмотра
            </p>
          </div>
        </>
      ),
    },
    {
      key: '2',
      label: (
        <span className="flex items-center gap-1">
          <StarFilled />
          Отзывы ({totalReviewsCount})
        </span>
      ),
      children: renderReviews(),
    },
  ];

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const resetSearch = () => {
    setSearchQuery('');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#654321]">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Ошибка"
        description={error}
        type="error"
        showIcon
        closable
        className="m-5"
      />
    );
  }

  return (
    <div className="bg-[#654321] min-h-screen p-6">
      <h2 className="text-[#D2B48C] text-2xl font-bold text-center mb-6">Наши массажисты</h2>
      
      <Input
        placeholder="Поиск по имени массажиста..."
        value={searchQuery}
        onChange={handleSearchChange}
        className="mb-4 p-2 rounded border border-[#654321]"
      />
      <Button 
        type="default" 
        onClick={resetSearch} 
        className="ml-2 mb-4"
      >
        Сбросить поиск
      </Button>

      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab} 
        items={tabItems}
        className="[&>.ant-tabs-nav>.ant-tabs-nav-wrap>.ant-tabs-nav-list>.ant-tabs-tab]:text-[#D2B48C]
                   [&>.ant-tabs-nav>.ant-tabs-nav-wrap>.ant-tabs-nav-list>.ant-tabs-tab-active]:text-white
                   [&>.ant-tabs-nav>.ant-tabs-nav-wrap>.ant-tabs-nav-list>.ant-tabs-tab]:font-medium
                   [&>.ant-tabs-nav>.ant-tabs-nav-ink]:bg-[#D2B48C]"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
        {filteredTherapists().length > 0 ? (
          filteredTherapists().map((therapist) => (
            <Card
              key={`therapist-${therapist.id}`}
              className="bg-[#D2B48C] border border-[#654321] rounded-lg shadow-md hover:shadow-lg transition-all"
              cover={
                <div className="bg-[#654321] p-4 flex justify-center">
                  <Avatar 
                    size={80} 
                    icon={<UserOutlined />} 
                    className="bg-[#D2B48C] text-[#654321] text-3xl"
                  />
                </div>
              }
              actions={[
                <Button 
                  type="primary" 
                  onClick={() => showTherapistDetails(therapist)}
                  className="bg-[#654321] hover:bg-[#543210] border-[#654321] font-bold w-full"
                >
                  Подробнее
                </Button>,
              ]}
            >
              <Meta
                title={<div className="text-[#654321] font-bold text-lg text-center">{therapist.name}</div>}
                description={
                  <div className="mt-4">
                    <Rate
                      disabled
                      value={therapist.rating}
                      allowHalf
                      className="[&>.ant-rate-star-full]:text-[#FFD700] [&>.ant-rate-star-zero]:text-[#FFD700]/30"
                    />
                    <p className="text-center text-[#654321] font-medium">{therapist.job_title}</p>
                  </div>
                }
              />
            </Card>
          ))
        ) : (
          <p className="text-center text-[#D2B48C]">Нет доступных массажистов</p>
        )}
      </div>

      {isModalOpen && selectedTherapist && (
        <Modal
          title={selectedTherapist.name}
          visible={isModalOpen}
          onCancel={handleCancel}
          footer={null}
          width={800}
          className="modal-custom"
        >
          <Tabs defaultActiveKey="1" items={modalTabItems} />
        </Modal>
      )}

      {certificatePreview.open && (
        <Modal
          visible={certificatePreview.open}
          title={certificatePreview.title}
          footer={null}
          onCancel={handleCertificateClose}
        >
          <Image src={certificatePreview.url} alt={certificatePreview.title} width="100%" />
        </Modal>
      )}
    </div>
  );
};

export default TherapistsTab;
