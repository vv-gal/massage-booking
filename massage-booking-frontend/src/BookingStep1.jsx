import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Spin, Alert, Rate, Input, Modal } from "antd";

const BookingStep1 = () => {
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    if (searchQuery === "") {
      setFilteredServices(services);
    } else {
      const filtered = services.filter(service =>
        service.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredServices(filtered);
    }
  }, [searchQuery, services]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json"
      };

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/clients/services/search`, {
        headers: headers
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Ошибка загрузки услуг");
      }

      const data = await response.json();
      const processedData = data.map(service => ({
        ...service,
        average_rating: service.average_rating ? Number(service.average_rating) : 0
      }));
      setServices(processedData);
      setFilteredServices(processedData);
    } catch (error) {
      console.error("Error fetching services:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectService = (service) => {
    Modal.confirm({
      title: "Подтвердите выбор",
      content: `Вы уверены, что хотите выбрать услугу "${service.name}"?`,
      okText: "Да",
      cancelText: "Отмена",
      onOk: () => {
        localStorage.setItem("selectedService", JSON.stringify(service));
        navigate("/booking/step2");
      }
    });
  };

  const getServiceEmoji = (serviceName) => {
    const emojiMap = {
      'массаж спины': '💆‍♂️',
      'расслабляющий': '😌',
      'спортивный': '🏋️',
      'антицеллюлитный': '👙',
      'тайский': '🇹🇭',
      'лечебный': '🏥',
      'ароматерапия': '🌸'
    };

    const name = serviceName.toLowerCase();
    for (const [key, emoji] of Object.entries(emojiMap)) {
      if (name.includes(key)) return emoji;
    }
    return '✨';
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  return (
    <div className="bg-[#654321] min-h-screen p-6">
      <div className="text-center mb-10">
        <h2 className="text-[#D2B48C] text-3xl font-bold mb-2">Выберите услугу</h2>
        <p className="text-[#D2B48C] text-lg">Выберите тип массажа, который вам нужен</p>

        <Input
          placeholder="Поиск по услуге"
          value={searchQuery}
          onChange={handleSearch}
          className="mb-6"
          style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}
        />
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin 
            size="large" 
            className="[&>.ant-spin-dot>.ant-spin-dot-item]:bg-[#D2B48C]" 
          />
          <span className="ml-4 text-[#D2B48C]">Загружаем список услуг...</span>
        </div>
      ) : error ? (
        <div className="flex justify-center">
          <Alert
            message="Ошибка"
            description={error}
            type="error"
            showIcon
            closable
            onClose={() => setError(null)}
            className="max-w-2xl"
          />
        </div>
      ) : filteredServices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <Card
              key={service.id}
              onClick={() => handleSelectService(service)}
              className="bg-[#D2B48C] border border-[#654321] rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer h-full hover:scale-105"
              styles={{
                body: {
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '20px'
                }
              }}
            >
              <div className="flex-grow">
                <div className="flex items-center mb-3">
                  <span className="text-2xl mr-2">{getServiceEmoji(service.name)}</span>
                  <h3 className="text-[#654321] text-xl font-semibold">{service.name}</h3>
                </div>

                <p className="text-[#654321] mb-4 line-clamp-3">
                  {service.description || "Профессиональный массаж для вашего комфорта и расслабления"}
                </p>

                {service.average_rating > 0 && (
                  <div className="mb-4 flex items-center">
                    <Rate 
                      disabled 
                      value={service.average_rating} 
                      allowHalf 
                      className="[&>.ant-rate-star-full]:text-[#FFD700] [&>.ant-rate-star-zero]:text-[#FFD700]/30 text-sm" 
                    />
                    <span className="text-[#654321] ml-2 text-sm">
                      {service.average_rating.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-auto pt-4 border-t border-[#654321]/30">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-[#654321]">
                    {service.price ? `${service.price} ₽` : "Цена по запросу"}
                  </span>
                  <button 
                    className="px-4 py-2 bg-[#654321] text-[#D2B48C] rounded-lg hover:bg-[#543210] transition-colors font-bold"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectService(service);
                    }}
                  >
                    Выбрать
                  </button>
                </div>
                {service.address && (
                  <div className="mt-2 text-sm text-[#654321]/80 truncate">
                    📍 {service.address}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="bg-[#D2B48C] rounded-xl shadow-md p-8 text-center max-w-2xl mx-auto border border-[#654321]">
          <p className="text-[#654321] text-lg mb-4">Не найдено доступных услуг</p>
          <p className="text-[#654321]/80 mb-6">Попробуйте изменить параметры поиска</p>
          <button
            onClick={fetchServices}
            className="bg-[#654321] hover:bg-[#543210] text-[#D2B48C] px-6 py-2 rounded-lg transition-colors font-medium"
          >
            ⟳ Обновить список
          </button>
        </div>
      )}
    </div>
  );
};

export default BookingStep1;