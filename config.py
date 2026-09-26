import os

class Config:
    # Удаляем MySQL и добавляем SQLite
    SQLALCHEMY_DATABASE_URI = "sqlite:///C:/Users/Варя/Documents/mess/app.db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False  # Отключаем уведомления
    
    # Остальные настройки (JWT, MAIL и т.д. остаются без изменений)
    SECRET_KEY = os.getenv("SECRET_KEY", os.urandom(24))
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "supersecretkey")
    UPLOAD_FOLDER = 'uploads'

    # Конфигурация для почты
    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", 587))
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "True") == "True"
    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
    MAIL_DEFAULT_SENDER = os.getenv("MAIL_DEFAULT_SENDER", MAIL_USERNAME)

    JSON_AS_ASCII = False  # Для корректного отображения кириллицы в JSON
    MYSQL_CHARSET = 'utf8mb4'
