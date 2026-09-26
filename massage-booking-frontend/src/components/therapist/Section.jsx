import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function CertificatesSection() {
  const { currentUser } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [certificateName, setCertificateName] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const response = await fetch('/api/therapists/certificates', {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      const data = await response.json();
      setCertificates(data);
    } catch (error) {
      console.error('Error fetching certificates:', error);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file || !certificateName) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('certificate_name', certificateName);

    try {
      await fetch('/api/therapists/certificates', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        },
        body: formData
      });
      fetchCertificates();
      setCertificateName('');
      setFile(null);
    } catch (error) {
      console.error('Error uploading certificate:', error);
    }
  };

  return (
    <div className="certificates-section">
      <h2>Мои сертификаты</h2>
      
      <div className="upload-form">
        <input type="file" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" />
        <input
          type="text"
          value={certificateName}
          onChange={(e) => setCertificateName(e.target.value)}
          placeholder="Название сертификата"
        />
        <button onClick={handleUpload}>Загрузить</button>
      </div>

      <div className="certificates-list">
        {certificates.map(cert => (
          <div key={cert.id} className="certificate-item">
            <h3>{cert.certificate_name}</h3>
            <a href={`${cert.file_path}`} target="_blank" rel="noopener noreferrer">
              Просмотреть сертификат
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}