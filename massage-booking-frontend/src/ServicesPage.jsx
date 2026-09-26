import React from "react";
import { Link } from "react-router-dom";

const ServicesPage = () => {
  const massageServices = [
    {
      name: "Классический массаж",
      description: "Традиционная техника для общего расслабления организма и улучшения кровообращения"
    },
    {
      name: "Спортивный массаж",
      description: "Специализированная техника для спортсменов, помогает подготовить мышцы к нагрузкам и ускорить восстановление"
    },
    {
      name: "Антицеллюлитный массаж",
      description: "Интенсивная методика, направленная на борьбу с проявлениями целлюлита и улучшение состояния кожи"
    },
    {
      name: "Лимфодренажный массаж",
      description: "Мягкая техника для улучшения лимфотока, снятия отеков и выведения токсинов"
    },
    {
      name: "Детский массаж",
      description: "Специальные щадящие методики для детей, способствующие правильному развитию опорно-двигательного аппарата"
    },
    {
      name: "Глубокий тканевый массаж",
      description: "Интенсивное воздействие на глубокие слои мышц и соединительной ткани для снятия хронических напряжений"
    },
    {
      name: "Массаж лица",
      description: "Техники для улучшения тонуса кожи лица, борьбы с морщинами и улучшения цвета лица"
    },
    {
      name: "Послеинсультный массаж",
      description: "Специализированная реабилитационная методика для восстановления после инсульта"
    },
    {
      name: "Расслабляющий массаж",
      description: "Мягкие техники для снятия стресса, психологического и мышечного напряжения"
    }
  ];

  return (
    <div className="min-h-screen py-12 px-4 bg-[#654321]">
      <div className="max-w-4xl mx-auto">
        {/* Заголовок страницы */}
        <h1 className="text-3xl font-bold text-white text-center mb-8">Наши услуги</h1>
        
        {/* Список услуг */}
        <div className="space-y-6 mb-10">
          {massageServices.map((service, index) => (
            <div 
              key={index} 
              className="bg-white bg-opacity-90 p-5 rounded-lg shadow-md hover:shadow-lg transition-shadow"
            >
              <h2 className="text-xl font-semibold text-[#5C4033] mb-2">{service.name}</h2>
              <p className="text-gray-700">{service.description}</p>
            </div>
          ))}
        </div>

        {/* Текст-ссылка с призывом к действию */}
        <div className="text-center mt-12">
          <Link 
            to="/register" 
            className="text-white text-xl hover:text-[#F5D7A1] transition-colors duration-300 cursor-pointer"
          >
            Запишитесь на процедуру и ощутите профессиональный подход наших специалистов!
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;