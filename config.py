import os
import secrets
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ["DATA_DIR"]).resolve() if os.getenv("DATA_DIR") else None


class Config:
    IS_HOSTED = os.getenv("RENDER") == "true"
    DATABASE_FILE = (DATA_DIR or PROJECT_DIR) / "app.db"
    UPLOAD_FOLDER = str((DATA_DIR or PROJECT_DIR / "static") / "uploads")
    CORS_ORIGINS = [
        origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
        if origin.strip()
    ]
    # Удаляем MySQL и добавляем SQLite
    SQLALCHEMY_DATABASE_URI = f"sqlite:///{DATABASE_FILE.as_posix()}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False  # Отключаем уведомления
    
    # Остальные настройки (JWT, MAIL и т.д. остаются без изменений)
    SECRET_KEY = os.getenv("SECRET_KEY") or (None if IS_HOSTED else secrets.token_hex(32))
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or SECRET_KEY

    # Конфигурация для почты
    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", 587))
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "True") == "True"
    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
    MAIL_DEFAULT_SENDER = os.getenv("MAIL_DEFAULT_SENDER", MAIL_USERNAME)

    JSON_AS_ASCII = False  # Для корректного отображения кириллицы в JSON
    MYSQL_CHARSET = 'utf8mb4'
