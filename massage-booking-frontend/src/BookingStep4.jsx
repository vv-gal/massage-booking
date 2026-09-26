import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, Spin, Alert, Modal } from "antd";

const BookingStep4 = () => {
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [serviceInfo, setServiceInfo] = useState(null);
  const [priceInfo, setPriceInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const service = JSON.parse(localStorage.getItem("selectedService"));
    const therapist = JSON.parse(localStorage.getItem("selectedTherapist"));
    const oil = JSON.parse(localStorage.getItem("selectedOil"));

    if (!service || !therapist || !oil) {
      navigate("/booking/step1");
      return;
    }

    setServiceInfo({
      serviceName: service.name,
      therapistName: therapist.name,
      oilName: oil.name
    });

    const basePrice = service.price;
    setPriceInfo({
      30: Math.round(basePrice * 0.6),
      60: basePrice
    });

    setLoading(false);
  }, [navigate]);

  const handleSelectDuration = (duration) => {
    setSelectedDuration(duration);
  };

  const handleContinue = () => {
    if (!selectedDuration) {
      alert("Пожалуйста, выберите продолжительность сеанса");
      return;
    }
    setIsConfirmVisible(true);
  };

  const confirmSelection = () => {
    localStorage.setItem("selectedDuration", selectedDuration.toString());
    localStorage.setItem("calculatedPrice", priceInfo[selectedDuration].toString());
    setIsConfirmVisible(false);
    navigate("/booking/step5");
  };

  const handleBack = () => {
    navigate("/booking/step3");
  };

  return (
    <div className="bg-[#654321] min-h-screen p-6">
      <div className="text-center mb-10">
        <h2 className="text-[#D2B48C] text-2xl font-bold mb-2">
          Выберите продолжительность сеанса
        </h2>
        {serviceInfo && (
          <div className="text-[#D2B48C] space-y-1">
            <p>Услуга: <span className="font-medium">{serviceInfo.serviceName}</span></p>
            <p>Массажист: <span className="font-medium">{serviceInfo.therapistName}</span></p>
            <p>Масло: <span className="font-medium">{serviceInfo.oilName}</span></p>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" className="[&>.ant-spin-dot>.ant-spin-dot-item]:bg-[#D2B48C]" />
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-6 mb-10">
          {Object.entries(priceInfo).map(([duration, price]) => (
            <Card
              key={duration}
              onClick={() => handleSelectDuration(parseInt(duration))}
              className={`w-full sm:w-64 cursor-pointer transition-all ${
                selectedDuration === parseInt(duration)
                  ? "border-2 border-[#654321] bg-[#D2B48C]/90"
                  : "border border-[#654321] bg-[#D2B48C] hover:bg-[#D2B48C]/80"
              }`}
            >
              <div className="text-center">
                <h3 className="text-xl font-bold text-[#654321] mb-1">
                  {duration} минут
                </h3>
                <p className="text-lg text-[#654321] font-semibold">
                  {price} ₽
                </p>
                {duration === "60" && serviceInfo && (
                  <p className="text-sm text-[#654321]/70 mt-1">
                    (базовая продолжительность)
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="flex justify-between mt-8">
        <Button
          onClick={handleBack}
          className="bg-[#D2B48C] hover:bg-[#654321] hover:text-[#D2B48C] border-[#654321] text-[#654321] font-bold"
        >
          Назад
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!selectedDuration}
          className={`font-bold ${
            selectedDuration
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
        <p>Вы выбрали продолжительность {selectedDuration} минут. Продолжить к следующему шагу?</p>
      </Modal>
    </div>
  );
};

export default BookingStep4;