import React from "react";
import { Link } from "react-router-dom";

const ContactsPage = () => {
  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center px-4 relative"
      style={{
        backgroundImage: `url('${import.meta.env.BASE_URL}images/backgraund.jpg')`,
      }}
    >
      <div
        className="p-8 rounded-2xl shadow-lg max-w-xl text-center"
        style={{ backgroundColor: "#D2B48C" }}
      >
        <h1 className="text-4xl font-bold mb-6 text-white drop-shadow">
          Контакты
        </h1>
        
        <div className="text-lg mb-6 text-white drop-shadow space-y-4">
          <p>Если у вас есть вопросы или предложения, свяжитесь с нами:</p>
          
          <div className="bg-[#5C4033] p-4 rounded-xl">
            <p className="font-semibold">Для массажистов:</p>
            <p>Если вы массажист и хотите стать частью нашей системы, напишите нам на почту:</p>
            <a 
              href="mailto:admin@example.com" 
              className="text-white hover:underline font-semibold"
            >
              admin@example.com
            </a>
          </div>
        </div>
        
        <Link
          to="/"
          className="bg-[#5C4033] hover:bg-[#4A3229] text-white font-semibold py-2 px-4 rounded-xl transition inline-block mt-4"
        >
          На главную
        </Link>
      </div>
    </div>
  );
};

export default ContactsPage;