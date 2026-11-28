import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Spin, Alert, Button, Image, Modal } from "antd";


const BookingStep3 = () => {
  const [oils, setOils] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOilId, setSelectedOilId] = useState(null);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const navigate = useNavigate();

  const selectedService = JSON.parse(localStorage.getItem("selectedService"));
  const selectedTherapist = JSON.parse(localStorage.getItem("selectedTherapist"));

  useEffect(() => {
    fetchOils();
  }, []);

  const fetchOils = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/clients/oils`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Ошибка загрузки масел");
      }

      const data = await response.json();
      setOils(data);
    } catch (error) {
      console.error("Ошибка при загрузке масел:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOil = (oil) => {
    setSelectedOilId(oil.id);
  };

  const handleContinue = () => {
    if (!selectedOilId) {
      setError("Пожалуйста, выберите масло");
      return;
    }
    setIsConfirmVisible(true);
  };

  const confirmSelection = () => {
    const selectedOil = oils.find(oil => oil.id === selectedOilId);
    localStorage.setItem("selectedOil", JSON.stringify(selectedOil));
    setIsConfirmVisible(false);
    navigate("/booking/step4");
  };

  const handleBack = () => {
    navigate("/booking/step2");
  };

  return (
    <div className="bg-[#654321] min-h-screen p-6">
      <div className="text-center mb-10">
        <h2 className="text-[#D2B48C] text-2xl font-bold mb-2">
          Выберите масло для массажа
        </h2>
        <p className="text-[#D2B48C]">
          {selectedService?.name && `Услуга: ${selectedService.name}`}
          {selectedTherapist?.name && ` | Массажист: ${selectedTherapist.name}`}
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" className="[&>.ant-spin-dot>.ant-spin-dot-item]:bg-[#D2B48C]" />
        </div>
      ) : error ? (
        <div className="flex justify-center">
          <Alert
            message="Ошибка"
            description={error}
            type="error"
            showIcon
            closable
            className="max-w-2xl"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {oils.map((oil) => (
            <Card
              key={oil.id}
              onClick={() => handleSelectOil(oil)}
              className={`bg-[#D2B48C] border-2 rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer h-full ${
                selectedOilId === oil.id ? "border-[#654321]" : "border-transparent"
              }`}
              styles={{
                body: {
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }
              }}
            >
              <div className="flex flex-col items-center h-full">
                <div className="mb-4 flex justify-center">
                  <Image
                    src={oil.image_url}
                    alt={oil.name}
                    width={128}
                    height={128}
                    className="object-cover rounded-lg border border-[#654321]"
                    fallback="/static/images/default-oil.jpg"
                    preview={false}
                  />
                </div>
                <h3 className="text-[#654321] text-xl font-bold text-center mb-2">
                  {oil.name}
                </h3>
                <p className="text-[#654321] text-center flex-grow">
                  {oil.description}
                </p>
                <div className="mt-4">
                  <span
                    className={`px-4 py-2 rounded-lg font-bold ${
                      selectedOilId === oil.id
                        ? "bg-[#654321] text-[#D2B48C]"
                        : "bg-[#654321]/20 text-[#654321]"
                    }`}
                  >
                    {selectedOilId === oil.id ? "Выбрано" : "Выбрать"}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <Button
          onClick={handleBack}
          className="bg-[#D2B48C] hover:bg-[#654321] hover:text-[#D2B48C] border-[#654321] text-[#654321] font-bold"
        >
          Назад
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!selectedOilId}
          className={`font-bold ${
            selectedOilId
              ? "bg-[#654321] text-[#D2B48C] hover:bg-[#543210]"
              : "bg-[#654321]/30 text-[#654321]/50 cursor-not-allowed"
          }`}
        >
          Продолжить
        </Button>
      </div>

      <Modal
        title="Подтверждение выбора"
        open={isConfirmVisible}
        onOk={confirmSelection}
        onCancel={() => setIsConfirmVisible(false)}
        okText="Подтвердить"
        cancelText="Отмена"
      >
        <p>Вы уверены, что хотите выбрать это масло и перейти к следующему шагу?</p>
      </Modal>
    </div>
  );
};

export default BookingStep3;