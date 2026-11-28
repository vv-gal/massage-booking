import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, Spin, Alert, Divider, Tag, Modal } from "antd";
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { EnvironmentOutlined, ClockCircleOutlined, ExclamationCircleFilled, CloseOutlined } from '@ant-design/icons';

dayjs.locale('ru');
const { confirm } = Modal;

const BookingSummary = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mapLoading, setMapLoading] = useState(true);
  const [bookingData, setBookingData] = useState(null);
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const placemarkRef = useRef(null);

  const getBookingData = useCallback(() => {
    try {
      const selectedService = JSON.parse(localStorage.getItem("selectedService"));
      const selectedTherapist = JSON.parse(localStorage.getItem("selectedTherapist"));
      const selectedOil = JSON.parse(localStorage.getItem("selectedOil"));
      const selectedSlot = JSON.parse(localStorage.getItem("selectedSlot"));
      const selectedDuration = localStorage.getItem("selectedDuration");
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { state: { from: "/booking/summary" } });
        return null;
      }

      if (!selectedService || !selectedTherapist || !selectedOil || !selectedSlot || !selectedDuration) {
        navigate("/booking/step1");
        return null;
      }

      return { selectedService, selectedTherapist, selectedOil, selectedSlot, selectedDuration, token };
    } catch (error) {
      console.error("Ошибка при чтении данных бронирования:", error);
      navigate("/booking/step1");
      return null;
    }
  }, [navigate]);

  useEffect(() => {
    const data = getBookingData();
    if (data) {
      setBookingData(data);
    }
  }, [getBookingData]);

  useEffect(() => {
    if (!bookingData?.selectedService?.address) {
      setMapLoading(false);
      return;
    }

    const initMap = () => {
      if (!window.ymaps) return;

      const address = bookingData.selectedService.address || "Таганрог";
      const defaultCoords = [47.2362, 38.8969];

      window.ymaps.geocode(address, { results: 1 })
        .then((res) => {
          const coords = res.geoObjects.get(0)?.geometry.getCoordinates() || defaultCoords;
          
          if (mapInstance.current) {
            mapInstance.current.destroy();
          }

          mapInstance.current = new window.ymaps.Map(mapRef.current, {
            center: coords,
            zoom: 15,
            controls: ['zoomControl', 'fullscreenControl']
          });

          placemarkRef.current = new window.ymaps.Placemark(coords, {
            balloonContent: address
          }, {
            preset: 'islands#blueDotIcon'
          });

          mapInstance.current.geoObjects.add(placemarkRef.current);
          setMapLoading(false);
        })
        .catch(() => {
          if (mapInstance.current) {
            mapInstance.current.destroy();
          }
          mapInstance.current = new window.ymaps.Map(mapRef.current, {
            center: defaultCoords,
            zoom: 12,
            controls: ['zoomControl', 'fullscreenControl']
          });
          setMapLoading(false);
        });
    };

    if (!window.ymaps) {
      const existingScript = document.querySelector('script[src*="api-maps.yandex.ru"]');
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://api-maps.yandex.ru/2.1/?apikey=48184e6a-c70a-41e0-936a-a41b932a27cf&lang=ru_RU';
        script.onload = () => {
          window.ymaps.ready(initMap);
        };
        script.onerror = () => {
          console.error("Failed to load Yandex Maps");
          setMapLoading(false);
        };
        document.body.appendChild(script);
      } else if (window.ymaps) {
        window.ymaps.ready(initMap);
      }
    } else {
      window.ymaps.ready(initMap);
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.destroy();
        mapInstance.current = null;
      }
    };
  }, [bookingData?.selectedService?.address]);

  const handleConfirmBooking = useCallback(async () => {
    if (!bookingData) return;

    confirm({
      title: 'Подтверждение бронирования',
      icon: <ExclamationCircleFilled />,
      content: 'Вы уверены, что хотите подтвердить запись? После подтверждения изменить данные будет невозможно.',
      okText: 'Подтвердить',
      cancelText: 'Отмена',
      async onOk() {
        try {
          setIsLoading(true);
          setMessage("");

          const dateTime = `${bookingData.selectedSlot.date} ${bookingData.selectedSlot.time}:00`;

          const response = await fetch(`${API_BASE_URL}/clients/bookings`, {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${bookingData.token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              service_id: bookingData.selectedService.id,
              therapist_id: bookingData.selectedTherapist.id,
              oil_id: bookingData.selectedOil.id,
              duration: Number(bookingData.selectedDuration),
              date_time: dateTime,
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Ошибка при бронировании");
          }

          setMessage("✅ Бронирование успешно завершено! Вы будете перенаправлены...");
          
          localStorage.removeItem("selectedService");
          localStorage.removeItem("selectedTherapist");
          localStorage.removeItem("selectedOil");
          localStorage.removeItem("selectedSlot");
          localStorage.removeItem("selectedDuration");

          setTimeout(() => navigate("/client-dashboard"), 2000);
        } catch (error) {
          console.error("Ошибка бронирования:", error);
          setMessage(`❌ Ошибка: ${error.message}`);
        } finally {
          setIsLoading(false);
        }
      },
    });
  }, [bookingData, navigate]);

  const handleBack = useCallback(() => {
    navigate("/booking/step5");
  }, [navigate]);

  const handleCancel = useCallback(() => {
    localStorage.removeItem("selectedService");
    localStorage.removeItem("selectedTherapist");
    localStorage.removeItem("selectedOil");
    localStorage.removeItem("selectedSlot");
    localStorage.removeItem("selectedDuration");
    navigate("/client-dashboard");
  }, [navigate]);

  if (!bookingData) {
    return (
      <div className="bg-[#654321] min-h-screen flex items-center justify-center">
        <Card className="bg-[#D2B48C] border border-[#654321] w-full max-w-md">
          <Spin size="large" className="[&>.ant-spin-dot>.ant-spin-dot-item]:bg-[#654321]" />
        </Card>
      </div>
    );
  }

  const totalPrice = bookingData.selectedService.price * (bookingData.selectedDuration / 60);

  return (
    <div className="bg-[#654321] min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-[#D2B48C] border border-[#654321] mb-6">
          <h2 className="text-[#654321] text-2xl font-bold text-center mb-4">
            Подтверждение бронирования
          </h2>

          <Divider className="bg-[#654321]" />

          <div className="mb-6">
            <h3 className="text-[#654321] text-xl font-bold mb-4 flex items-center">
              <ClockCircleOutlined className="mr-2" />
              Детали бронирования
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <p className="text-[#654321]">
                  <span className="font-bold">Услуга:</span> {bookingData.selectedService.name}
                </p>
                <p className="text-[#654321]">
                  <span className="font-bold">Массажист:</span> {bookingData.selectedTherapist.name}
                </p>
                <p className="text-[#654321]">
                  <span className="font-bold">Масло:</span> {bookingData.selectedOil.name}
                </p>
              </div>
              <div className="space-y-3">
                <p className="text-[#654321]">
                  <span className="font-bold">Продолжительность:</span> {bookingData.selectedDuration} мин
                </p>
                <p className="text-[#654321]">
                  <span className="font-bold">Дата:</span> {dayjs(bookingData.selectedSlot.date).format('DD.MM.YYYY')}
                </p>
                <p className="text-[#654321]">
                  <span className="font-bold">Время:</span> {bookingData.selectedSlot.time}
                </p>
              </div>
            </div>

            <Divider className="bg-[#654321] my-4" />

            <p className="text-[#654321] text-xl font-bold text-right">
              Итого: {totalPrice.toFixed(2)} ₽
            </p>
          </div>

          <Divider className="bg-[#654321]" />

          <div>
            <h3 className="text-[#654321] text-xl font-bold mb-4 flex items-center">
              <EnvironmentOutlined className="mr-2" />
              Местоположение
            </h3>
            
            <p className="text-[#654321] mb-4">
              <span className="font-bold">Адрес:</span> {bookingData.selectedService.address || "Не указан"}
            </p>
            
            <div 
              ref={mapRef} 
              className="h-64 w-full rounded-lg border border-[#654321] relative"
            >
              {mapLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#D2B48C]/70">
                  <Spin size="large" className="[&>.ant-spin-dot>.ant-spin-dot-item]:bg-[#654321]" />
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex gap-4">
            <Button 
              onClick={handleBack}
              className="bg-[#D2B48C] hover:bg-[#654321] hover:text-[#D2B48C] border-[#654321] text-[#654321] font-bold h-12"
              disabled={isLoading}
            >
              Назад
            </Button>
            <Button 
              onClick={handleCancel}
              icon={<CloseOutlined />}
              className="bg-[#D2B48C] hover:bg-[#654321] hover:text-[#D2B48C] border-[#654321] text-[#654321] font-bold h-12"
              disabled={isLoading}
            >
              Отмена
            </Button>
          </div>
          <Button 
            onClick={handleConfirmBooking}
            loading={isLoading}
            className="bg-[#654321] hover:bg-[#543210] border-[#654321] text-[#D2B48C] font-bold h-12"
          >
            Подтвердить бронирование
          </Button>
        </div>

        {message && (
          <Alert
            message={message.startsWith("✅") ? "Успех" : "Ошибка"}
            description={message.replace(/^❌|✅/, "").trim()}
            type={message.startsWith("✅") ? "success" : "error"}
            showIcon
            className="mt-6"
          />
        )}
      </div>
    </div>
  );
};

export default BookingSummary;