import { API_BASE_URL } from './utils/apiBase';
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function UploadCertificate() {
  const [file, setFile] = useState(null);
  const [certificateName, setCertificateName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [loadingCertificates, setLoadingCertificates] = useState(true);

  const fetchCertificates = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get(`${API_BASE_URL}/therapists/certificates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // ПРИМЕНЯЕМ full_url для сертификатов
      const updatedCertificates = response.data.map(cert => ({
        ...cert,
        full_url: `${API_BASE_URL}/${cert.file_path.replace(/\\/g, '/')}` // заменяем \ на /
      }));
      setCertificates(updatedCertificates);
      console.log('Fetched certificates:', updatedCertificates);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      setError('Не удалось загрузить сертификаты');
    } finally {
      setLoadingCertificates(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!file || !certificateName) {
      setError('Заполните все поля!');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('certificate_name', certificateName);

    const token = localStorage.getItem('token');
    setLoading(true);

    try {
      await axios.post(`${API_BASE_URL}/therapists/certificates`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      alert('Сертификат успешно загружен!');
      setCertificateName('');
      setFile(null);
      fetchCertificates();
    } catch (error) {
      console.error('Upload error:', error);
      setError('Ошибка при загрузке сертификата');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCertificate = async (certificateId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_BASE_URL}/therapists/certificates/${certificateId}/delete`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Сертификат удалён!');
      fetchCertificates();
    } catch (error) {
      console.error('Error deleting certificate:', error);
      setError('Ошибка при удалении сертификата');
    }
  };

  return (
    <div className="min-h-screen bg-[#654321] flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-[#654321] rounded-lg shadow-md">
        <div className="p-6">
          <h2 className="text-2xl font-semibold mb-6 text-white">Добавить сертификат</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4 mb-8">
            <div>
              <label htmlFor="certificateName" className="block text-sm font-medium text-white mb-1">
                Название сертификата
              </label>
              <input
                type="text"
                id="certificateName"
                placeholder="Введите название сертификата"
                value={certificateName}
                onChange={(e) => setCertificateName(e.target.value)}
                className={`w-full p-2 rounded-md border ${error && !certificateName ? 'border-red-500' : 'border-gray-300'}`}
              />
              {error && !certificateName && <p className="mt-1 text-xs text-red-500">Поле обязательно для заполнения</p>}
            </div>

            <div>
              <label htmlFor="file" className="block text-sm font-medium text-white mb-1">
                Загрузить сертификат
              </label>
              <input
                type="file"
                id="file"
                accept="image/*,.pdf"
                onChange={(e) => setFile(e.target.files[0])}
                className={`w-full p-2 rounded-md border ${error && !file ? 'border-red-500' : 'border-gray-300'}`}
              />
              {error && !file && <p className="mt-1 text-xs text-red-500">Поле обязательно для загрузки файла</p>}
            </div>

            {file && (
              <div className="mt-4">
                {file.type.startsWith('image/') ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt="Предпросмотр"
                    className="w-full h-40 object-contain rounded-md bg-white p-1"
                  />
                ) : (
                  <div className="w-full h-40 flex items-center justify-center bg-gray-100 rounded-md">
                    <span className="text-gray-500">PDF-документ (предпросмотр недоступен)</span>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 px-4 rounded-md text-white font-medium ${loading ? 'bg-gray-500 cursor-not-allowed' : 'bg-yellow-500 hover:bg-yellow-600'}`}
            >
              {loading ? 'Загрузка...' : 'Загрузить'}
            </button>

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          </form>

          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4 text-white">Мои сертификаты</h3>

            {loadingCertificates ? (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-yellow-500"></div>
              </div>
            ) : certificates.length === 0 ? (
              <p className="text-white text-center">Нет загруженных сертификатов</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {certificates.map((cert) => (
                  <div key={cert.id} className="bg-white rounded-lg overflow-hidden shadow">
                    <div className="p-4">
                      <h4 className="text-lg font-medium text-gray-800">{cert.certificate_name}</h4>
                      <p className="text-sm text-gray-500 mb-2">
                        Дата: {new Date(cert.date_issued).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="bg-gray-100 flex items-center justify-center h-48">
                      {cert.full_url.endsWith('.pdf') ? (
                        <div className="text-center p-4">
                          <span className="text-gray-500 block mb-2">PDF-документ</span>
                          <a 
                            href={cert.full_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-yellow-600 hover:underline"
                          >
                            Открыть PDF
                          </a>
                        </div>
                      ) : (
                        <img
                          src={cert.full_url}
                          alt={cert.certificate_name}
                          className="w-full h-full object-contain p-2"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/300x200?text=Изображение+не+загружено';
                          }}
                        />
                      )}
                    </div>
                    <div className="p-4">
                      <button
                        onClick={() => handleDeleteCertificate(cert.id)}
                        className="text-red-600 hover:underline"
                      >
                        Удалить сертификат
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadCertificate;
