import React from "react";

const AboutPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ backgroundColor: "#654321" }}>
      <div className="max-w-4xl w-full text-white px-6">
        <h1 className="text-4xl font-bold mb-8 text-center">О платформе MassageBook</h1>
        
        <p className="text-lg mb-8 text-center">
          MassageBook — это инновационная платформа для удобного взаимодействия между клиентами 
          и профессиональными массажистами.
        </p>

        <h2 className="text-2xl font-semibold mb-4 mt-8">Для клиентов:</h2>
        <ul className="space-y-3 mb-8 pl-5">
          <li>• Доступ к каталогу сертифицированных массажистов с профилями</li>
          <li>• Просмотр сертификатов специалистов</li>
          <li>• Фильтрация по рейтингу, цене, местоположению и специализации</li>
          <li>• Онлайн-бронирование сеансов в несколько кликов</li>
          <li>• Просмотр бронирований</li>
          <li>• Возможность оставлять отзывы о специалистах</li>
        </ul>

        <h2 className="text-2xl font-semibold mb-4">Для массажистов:</h2>
        <ul className="space-y-3 mb-8 pl-5">
          <li>• Загрузка и подтверждение профессиональных сертификатов</li>
          <li>• Управление расписанием и доступностью для записи</li>
          <li>• Просмотр бронирований в удобном календаре</li>
          <li>• Подтверждение или отмена запросов на бронирование</li>
          <li>• Настройка своих услуг с указанием специализации и цен</li>
          <li>• Получение уведомлений о новых записях</li>
        </ul>

        <h2 className="text-2xl font-semibold mb-4">Наши преимущества:</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div>
            <h3 className="font-medium">Безопасность</h3>
            <p>Все массажисты проходят проверку сертификатов</p>
          </div>
          <div>
            <h3 className="font-medium">Прозрачность</h3>
            <p>Честные отзывы и рейтинги от реальных клиентов</p>
          </div>
          <div>
            <h3 className="font-medium">Удобство</h3>
            <p>Вся информация и запись в одном месте</p>
          </div>
          <div>
            <h3 className="font-medium">Экономия времени</h3>
            <p>Быстрый поиск по нужным параметрам</p>
          </div>
        </div>

        <p className="text-center text-lg mt-8">
          Присоединяйтесь к MassageBook и откройте новый уровень комфорта в поиске и оказании массажных услуг!
        </p>
      </div>
    </div>
  );
};

export default AboutPage;