import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Spin, Alert, DatePicker, Tag, Divider, Modal } from 'antd';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { CalendarOutlined, ClockCircleOutlined, ExclamationCircleFilled } from '@ant-design/icons';

dayjs.locale('ru');
const { confirm } = Modal;

const BookingStep5 = () => {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [filteredSlots, setFilteredSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [authChecked, setAuthChecked] = useState(false);
  const navigate = useNavigate();

  // Проверяем наличие всех необходимых данных
  useEffect(() => {
    const checkBookingData = () => {
      const selectedTherapist = JSON.parse(localStorage.getItem("selectedTherapist"));
      const selectedDuration = localStorage.getItem("selectedDuration");
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { state: { from: "/booking/step5" } });
        return false;
      }

      if (!selectedTherapist?.id || !selectedDuration) {
        navigate("/booking/step1");
        return false;
      }

      return true;
    };

    if (checkBookingData()) {
      setAuthChecked(true);
      fetchAvailability();
    }
  }, [navigate]);

  const fetchAvailability = async () => {
    if (!authChecked) return;

    try {
      setLoading(true);
      setError(null);
      setSelectedSlot(null);

      const selectedTherapist = JSON.parse(localStorage.getItem("selectedTherapist"));
      const selectedDuration = localStorage.getItem("selectedDuration");
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/clients/therapists/${selectedTherapist.id}/availability?` +
        `duration=${selectedDuration}&date_from=${selectedDate.format('YYYY-MM-DD')}&date_to=${selectedDate.add(7, 'day').format('YYYY-MM-DD')}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Не удалось получить расписание');
      }

      const data = await response.json();
      const slots = data.available_slots || [];
      
      setAvailableSlots(slots);
      setFilteredSlots(slots);
      
      if (slots.length === 0) {
        setError('Нет доступных слотов на выбранный период. Пожалуйста, выберите другую дату.');
      }
    } catch (err) {
      console.error("Ошибка при загрузке расписания:", err);
      setError(err.message || 'Произошла ошибка при загрузке доступного времени');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authChecked) {
      fetchAvailability();
    }
  }, [selectedDate, authChecked]);

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setFilteredSlots(prevSlots => 
      prevSlots.filter(s => 
        !(s.date === slot.date && s.start_time === slot.start_time)
      )
    );
    localStorage.setItem("selectedSlot", JSON.stringify({
      date: slot.date,
      time: slot.start_time
    }));
  };

  const groupSlotsByDate = (slots) => {
    return slots.reduce((acc, slot) => {
      const date = slot.date;
      if (!acc[date]) acc[date] = [];
      acc[date].push(slot);
      return acc;
    }, {});
  };

  const handleConfirm = () => {
    if (!selectedSlot) {
      setError("Пожалуйста, выберите время для записи");
      return;
    }

    confirm({
      title: 'Подтверждение записи',
      icon: <ExclamationCircleFilled />,
      content: `Вы уверены, что хотите записаться на ${dayjs(selectedSlot.date).format('dddd, D MMMM')} в ${selectedSlot.start_time}?`,
      okText: 'Подтвердить',
      cancelText: 'Отмена',
      onOk() {
        navigate("/booking/summary");
      },
    });
  };

  const handleDateChange = (date) => {
    setSelectedDate(date || dayjs());
  };

  const handleBack = () => {
    navigate("/booking/step4");
  };

  if (!authChecked) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#654321]">
        <Spin size="large" className="[&>.ant-spin-dot>.ant-spin-dot-item]:bg-[#D2B48C]" />
      </div>
    );
  }

  const selectedTherapist = JSON.parse(localStorage.getItem("selectedTherapist"));
  const selectedDuration = localStorage.getItem("selectedDuration");

  return (
    <div className="bg-[#654321] min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-[#D2B48C] text-2xl font-bold mb-2">
            Выберите удобное время
          </h2>
          <p className="text-[#D2B48C]">
            Массажист: <span className="font-medium">{selectedTherapist?.name}</span>
          </p>
          <p className="text-[#D2B48C]">
            Продолжительность: <span className="font-medium">{selectedDuration} минут</span>
          </p>
        </div>

        <Card className="bg-[#D2B48C] border border-[#654321] mb-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center">
              <CalendarOutlined className="text-[#654321] mr-2" />
              <DatePicker
                value={selectedDate}
                onChange={handleDateChange}
                format="DD MMMM YYYY"
                className="border-[#654321]"
                allowClear={false}
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            </div>
            <Button 
              onClick={fetchAvailability}
              className="bg-[#654321] text-[#D2B48C] hover:bg-[#543210] border-[#654321]"
              loading={loading}
            >
              Обновить расписание
            </Button>
          </div>
        </Card>

        {loading && (
          <div className="flex justify-center my-8">
            <Spin size="large" className="[&>.ant-spin-dot>.ant-spin-dot-item]:bg-[#D2B48C]" />
          </div>
        )}

        {error && (
          <Alert
            message="Ошибка"
            description={error}
            type="error"
            showIcon
            closable
            onClose={() => setError(null)}
            className="mb-6"
          />
        )}

        {!loading && !error && (
          <div className="space-y-6">
            {Object.entries(groupSlotsByDate(filteredSlots)).map(([date, slots]) => (
              <Card 
                key={date} 
                className="bg-[#D2B48C] border border-[#654321]"
                title={
                  <span className="text-[#654321] font-bold">
                    {dayjs(date).format('dddd, D MMMM')}
                  </span>
                }
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {slots.map((slot, index) => (
                    <Button
                      key={index}
                      onClick={() => handleSlotSelect(slot)}
                      className={`h-16 flex flex-col items-center justify-center ${
                        selectedSlot?.date === slot.date && selectedSlot?.start_time === slot.start_time
                          ? 'bg-[#654321] text-[#D2B48C]'
                          : 'bg-[#D2B48C] text-[#654321] border-[#654321] hover:bg-[#654321] hover:text-[#D2B48C]'
                      }`}
                    >
                      <div className="flex items-center">
                        <ClockCircleOutlined className="mr-1" />
                        <span>{slot.start_time}</span>
                      </div>
                      <div className="text-xs">{slot.end_time}</div>
                    </Button>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}

        {selectedSlot && (
          <Card className="bg-[#D2B48C] border border-[#654321] mt-6">
            <div className="text-center">
              <h3 className="text-[#654321] font-bold text-lg mb-2">
                Вы выбрали время:
              </h3>
              <Tag color="#654321" className="text-[#D2B48C] text-lg py-2 px-4">
                {dayjs(selectedSlot.date).format('dddd, D MMMM')} в {selectedSlot.start_time}
              </Tag>
              <Divider className="my-4 bg-[#654321]" />
              <div className="flex justify-between">
                <Button
                  onClick={handleBack}
                  className="bg-[#D2B48C] hover:bg-[#654321] hover:text-[#D2B48C] border-[#654321] text-[#654321] font-bold"
                >
                  Назад
                </Button>
                <Button
                  onClick={handleConfirm}
                  className="bg-[#654321] text-[#D2B48C] hover:bg-[#543210] border-[#654321] font-bold"
                  size="large"
                >
                  Подтвердить запись
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default BookingStep5;