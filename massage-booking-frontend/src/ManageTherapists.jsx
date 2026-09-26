import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Modal, Image, Tag, message, Button } from 'antd';
import { FilePdfOutlined, FileImageOutlined } from '@ant-design/icons';

const ManageTherapists = () => {
  const [therapists, setTherapists] = useState([]);
  const [error, setError] = useState('');
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [newTherapist, setNewTherapist] = useState({
    name: '',
    email: '',
    password: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [certificatePreview, setCertificatePreview] = useState({
    open: false,
    url: '',
    title: '',
    certificates: []
  });

  const extractFilename = (filepath) => {
    if (!filepath) return '';
    return filepath.replace(/\\/g, '/').split('/').pop();
  };

  const viewCertificates = async (therapistId, therapistName) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`http://127.0.0.1:5000/admin/therapists/${therapistId}/certificates`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const certificates = response.data.certificates;

    if (!certificates || certificates.length === 0) {
      message.info(`У массажиста ${therapistName} нет сертификатов.`);
      return;
    }

    Modal.info({
      title: `Сертификаты массажиста: ${therapistName}`,
      content: (
        <div className="max-h-[400px] overflow-y-auto">
          {certificates.map((cert, index) => (
            <div key={index} className="mb-2 p-2 bg-gray-100 rounded">
              <div className="font-semibold text-gray-800">{cert.certificate || `Сертификат ${index + 1}`}</div>
              {cert.file_url && (
                <Button
                  type="link"
                  size="small"
                  className="mt-1"
                  onClick={() => {
                    // Добавляем слэш, если его нет в начале file_url
                    const fileUrl = cert.file_url.startsWith('/') 
                      ? `http://127.0.0.1:5000${cert.file_url}`
                      : `http://127.0.0.1:5000/${cert.file_url}`;
                    window.open(fileUrl, '_blank');
                  }}
                >
                  <FilePdfOutlined /> Просмотреть сертификат
                </Button>
              )}
            </div>
          ))}
        </div>
      ),
      okText: 'Закрыть',
      width: 600,
    });
  } catch (err) {
    console.error('Ошибка при получении сертификатов:', err);
    message.error('Не удалось загрузить сертификаты');
  }
};

  const handleCertificatePreview = (cert) => {
    if (!cert.file_url) {
      message.warning(`Сертификат "${cert.certificate}" не имеет прикрепленного файла.`);
      return;
    }

    const filename = extractFilename(cert.file_url);
    const fileExtension = filename.split('.').pop().toLowerCase();
    const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(fileExtension);

    if (isImage) {
      setCertificatePreview(prev => ({
        ...prev,
        url: `http://127.0.0.1:5000${cert.file_url}`
      }));
    } else {
      window.open(`http://127.0.0.1:5000${cert.file_url}`, '_blank');
    }
  };

  const handleCertificateClose = () => {
    setCertificatePreview({
      open: false,
      url: '',
      title: '',
      certificates: []
    });
  };

  const renderCertificates = () => {
    if (!certificatePreview.certificates || certificatePreview.certificates.length === 0) {
      return <p className="text-white">Нет сертификатов для отображения</p>;
    }

    return certificatePreview.certificates.map((cert, index) => {
      const filename = cert.file_url ? extractFilename(cert.file_url) : `Сертификат ${index + 1}`;
      const fileExtension = filename.split('.').pop().toLowerCase();
      const isPdf = fileExtension === 'pdf';
      const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(fileExtension);
      const icon = isPdf ? <FilePdfOutlined /> : <FileImageOutlined />;
      const color = isPdf ? 'red' : 'green';

      return (
        <div key={`cert-${index}`} className="mb-4 p-3 bg-gray-700 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <Tag 
              icon={icon}
              color={color}
              onClick={() => handleCertificatePreview(cert)}
              className="cursor-pointer flex items-center gap-1 hover:opacity-80"
            >
              {cert.certificate || filename}
            </Tag>
            <span className="text-gray-300 text-sm">
              {cert.date_issued || 'Дата не указана'}
            </span>
          </div>
          {cert.file_url && (
            <button
              onClick={() => handleCertificatePreview(cert)}
              className="text-blue-400 hover:text-blue-300 text-sm underline"
            >
              Просмотреть сертификат
            </button>
          )}
        </div>
      );
    });
  };

  const deleteTherapist = async (therapistId) => {
    const isConfirmed = window.confirm(`Вы уверены, что хотите удалить массажиста с ID ${therapistId}?`);
    if (!isConfirmed) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://127.0.0.1:5000/admin/therapists/${therapistId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTherapists(prevTherapists =>
        prevTherapists.filter(therapist => therapist.id !== therapistId)
      );
      setError('');
      message.success('Массажист успешно удален.');
    } catch (err) {
      console.error('Ошибка при удалении массажиста:', err);
      setError('Не удалось удалить массажиста.');
    }
  };

  const handleRegisterTherapist = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://127.0.0.1:5000/admin/therapists/register',
        {
          name: newTherapist.name,
          email: newTherapist.email,
          password: newTherapist.password,
          address: newTherapist.address
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const updatedResponse = await axios.get('http://127.0.0.1:5000/admin/therapists', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTherapists(updatedResponse.data);

      setNewTherapist({
        name: '',
        email: '',
        password: '',
        address: ''
      });
      setShowRegisterForm(false);
      message.success('Массажист успешно зарегистрирован! Расписание установлено: Пн-Пт с 9:00 до 18:00');
    } catch (err) {
      console.error('Ошибка при регистрации массажиста:', err);
      setError(err.response?.data?.error || 'Не удалось зарегистрировать массажиста.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchTherapists = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://127.0.0.1:5000/admin/therapists', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTherapists(response.data);
      } catch (err) {
        console.error('Ошибка при получении списка массажистов:', err);
        setError('Не удалось загрузить список массажистов.');
      }
    };

    fetchTherapists();
  }, []);

  if (error) {
    return <div className="text-white text-center">{error}</div>;
  }

  return (
    <div className="bg-[#654321] min-h-screen text-white p-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Управление массажистами</h2>
        <button
          onClick={() => setShowRegisterForm(!showRegisterForm)}
          className="bg-[#556B2F] text-white px-4 py-2 rounded-md hover:bg-[#445522] transition-colors"
        >
          {showRegisterForm ? 'Отменить' : '+ Добавить массажиста'}
        </button>
      </div>

      {showRegisterForm && (
        <div className="bg-[#D2B48C] text-black p-6 rounded-lg shadow-lg mb-8">
          <h3 className="text-2xl font-bold mb-4">Регистрация нового массажиста</h3>
          <form onSubmit={handleRegisterTherapist}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block mb-2 font-medium">Имя</label>
                <input
                  type="text"
                  value={newTherapist.name}
                  onChange={(e) => setNewTherapist({ ...newTherapist, name: e.target.value })}
                  className="w-full p-2 border rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 font-medium">Email</label>
                <input
                  type="email"
                  value={newTherapist.email}
                  onChange={(e) => setNewTherapist({ ...newTherapist, email: e.target.value })}
                  className="w-full p-2 border rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 font-medium">Пароль</label>
                <input
                  type="password"
                  value={newTherapist.password}
                  onChange={(e) => setNewTherapist({ ...newTherapist, password: e.target.value })}
                  className="w-full p-2 border rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 font-medium">Адрес</label>
                <input
                  type="text"
                  value={newTherapist.address}
                  onChange={(e) => setNewTherapist({ ...newTherapist, address: e.target.value })}
                  className="w-full p-2 border rounded-md"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-[#556B2F] text-white px-4 py-2 rounded-md hover:bg-[#445522] transition-colors"
              disabled={loading}
            >
              {loading ? 'Регистрация...' : 'Зарегистрировать'}
            </button>
          </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-[#D2B48C] text-black rounded-lg shadow-xl">
          <thead>
            <tr className="text-left text-lg bg-[#a67b5b]">
              <th className="p-4">ID</th>
              <th className="p-4">Имя</th>
              <th className="p-4">Email</th>
              <th className="p-4">Действия</th>
            </tr>
          </thead>
          <tbody>
            {therapists.map((therapist) => (
              <tr key={therapist.id} className="border-t border-[#a67b5b] hover:bg-[#e6c8a4] transition-colors">
                <td className="p-4">{therapist.id}</td>
                <td className="p-4">{therapist.name}</td>
                <td className="p-4">{therapist.email}</td>
                <td className="p-4 space-x-2">
                  <button
                    onClick={() => viewCertificates(therapist.id, therapist.name)}
                    className="bg-[#556B2F] text-white px-3 py-1 rounded-md hover:bg-[#445522] transition-colors"
                  >
                    📄 Сертификаты
                  </button>
                  <button
                    onClick={() => deleteTherapist(therapist.id)}
                    className="bg-[#8B0000] text-white px-3 py-1 rounded-md hover:bg-[#660000] transition-colors"
                  >
                    🗑️ Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        title={certificatePreview.title}
        open={certificatePreview.open}
        onCancel={handleCertificateClose}
        footer={null}
        width={800}
        bodyStyle={{ backgroundColor: '#654321' }}
      >
        {certificatePreview.url ? (
          <Image 
            src={certificatePreview.url} 
            alt="Просмотр сертификата" 
            style={{ maxWidth: '100%' }}
          />
        ) : (
          <div className="max-h-[500px] overflow-y-auto">
            {renderCertificates()}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageTherapists;