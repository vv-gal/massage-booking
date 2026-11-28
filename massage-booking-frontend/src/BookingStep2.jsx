import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Avatar, Rate, Spin, Alert, Button, Modal } from "antd";
import { UserOutlined } from "@ant-design/icons";

const BookingStep2 = () => {
  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const service = JSON.parse(localStorage.getItem("selectedService"));
    setSelectedService(service);

    if (service) {
      fetchTherapists(service.id);
    } else {
      setLoading(false);
      setError("Услуга не выбрана");
    }
  }, []);

  const fetchTherapists = async (serviceId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_BASE_URL}/clients/therapists/by-service?service_id=${serviceId}`,
        {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!response.ok) throw new Error("Ошибка загрузки массажистов");

      const data = await response.json();
      const sorted = [...data].sort((a, b) => (b.rating || 0) - (a.rating || 0));
      setTherapists(sorted);
    } catch (error) {
      console.error("Error fetching therapists:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTherapist = (therapist) => {
    Modal.confirm({
      title: "Подтверждение выбора",
      content: `Вы уверены, что хотите выбрать массажиста "${therapist.name}"?`,
      okText: "Да",
      cancelText: "Отмена",
      onOk: () => {
        localStorage.setItem("selectedTherapist", JSON.stringify(therapist));
        navigate("/booking/step3");
      }
    });
  };

  return (
    <div className="bg-[#654321] min-h-screen p-6">
      <div className="text-center mb-10">
        <h2 className="text-[#D2B48C] text-2xl font-bold mb-2">
          {selectedService?.name
            ? `Выберите массажиста для "${selectedService.name}"`
            : "Выберите массажиста"}
        </h2>
        <p className="text-[#D2B48C]">Доступные специалисты</p>
      </div>

      {error && (
        <div className="flex justify-center mb-6">
          <Alert
            message="Ошибка"
            description={
              <>
                {error}
                {selectedService?.id && (
                  <Button
                    type="link"
                    onClick={() => fetchTherapists(selectedService.id)}
                    className="ml-2 text-[#D2B48C]"
                  >
                    Повторить
                  </Button>
                )}
              </>
            }
            type="error"
            showIcon
            closable
            onClose={() => setError(null)}
            className="max-w-2xl"
          />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" className="[&>.ant-spin-dot>.ant-spin-dot-item]:bg-[#D2B48C]" />
        </div>
      ) : therapists.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {therapists.map((therapist) => (
            <Card
              key={therapist.id}
              className="bg-[#D2B48C] border border-[#654321] rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer hover:scale-105"
              onClick={() => handleSelectTherapist(therapist)}
            >
              <div className="flex items-center">
                <Avatar
                  size={64}
                  icon={<UserOutlined />}
                  className="bg-[#654321] text-[#D2B48C] text-2xl mr-4"
                />
                <div>
                  <h3 className="text-[#654321] text-xl font-bold">
                    🧑‍⚕️ {therapist.name || "Без имени"}
                  </h3>
                  <div className="flex items-center">
                    <Rate
                      disabled
                      value={therapist.rating || 0}
                      allowHalf
                      className="[&>.ant-rate-star-full]:text-[#FFD700] [&>.ant-rate-star-zero]:text-[#FFD700]/30 text-sm"
                    />
                    <span className="text-[#654321] ml-2">
                      ({therapist.review_count || 0})
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="primary"
                className="mt-4 w-full bg-[#654321] hover:bg-[#543210] border-none text-[#D2B48C] font-semibold"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectTherapist(therapist);
                }}
              >
                Выбрать
              </Button>
            </Card>
          ))}
        </div>
      ) : (
        <div className="bg-[#D2B48C] rounded-lg shadow-md p-8 text-center max-w-2xl mx-auto">
          <p className="text-[#654321] text-lg mb-4">
            {selectedService
              ? "Нет доступных массажистов для этой услуги"
              : "Сначала выберите услугу"}
          </p>
          <div className="flex justify-center gap-4">
            <Button
              onClick={() => navigate(-1)}
              className="bg-[#654321] hover:bg-[#543210] border-none text-[#D2B48C] font-semibold"
            >
              Назад
            </Button>
            {selectedService?.id && (
              <Button
                onClick={() => fetchTherapists(selectedService.id)}
                className="bg-[#654321] hover:bg-[#543210] border-none text-[#D2B48C] font-semibold"
              >
                Обновить
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingStep2;
