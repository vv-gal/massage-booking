from flask import Flask, jsonify, request, send_from_directory, url_for
from flask_cors import CORS
import os
import logging
from logging.handlers import RotatingFileHandler
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.utils import secure_filename
from flask_jwt_extended import jwt_required, get_jwt_identity
import sqlite3
from extensions import db, bcrypt, jwt
from file_utils import allowed_file  # Импорт из нового модуля

def create_app():
    app = Flask(__name__, static_folder='static')
    app.config.from_object("config.Config")
    if app.config["IS_HOSTED"]:
        app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1)

    # Базовые настройки
    app.config['JSON_AS_ASCII'] = False
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
        'connect_args': {'check_same_thread': False},
        'pool_pre_ping': True
    }

    # Настройка папок
    certificate_folder = os.path.join(app.config['UPLOAD_FOLDER'], 'certificates')
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    os.makedirs(certificate_folder, exist_ok=True)
    os.makedirs(app.instance_path, exist_ok=True)

    # Настройка логирования
    handler = RotatingFileHandler('app.log', maxBytes=10000, backupCount=3)
    handler.setFormatter(logging.Formatter(
        '[%(asctime)s] %(levelname)s in %(module)s: %(message)s'
    ))
    app.logger.addHandler(handler)
    app.logger.setLevel(logging.INFO)

    # Проверка конфигурации
    if not app.config.get("JWT_SECRET_KEY"):
        app.logger.error("JWT_SECRET_KEY is not set in configuration!")
        raise ValueError("JWT_SECRET_KEY is not set in configuration!")

    # Инициализация расширений
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)

    # Настройка CORS
    CORS(app, resources={r"/*": {"origins": app.config["CORS_ORIGINS"]}}, supports_credentials=True)

    # Обработчики ошибок
    @app.errorhandler(sqlite3.Error)
    def handle_sqlite_error(e):
        app.logger.error(f"SQLite error occurred: {str(e)}")
        db.session.rollback()
        return jsonify({"error": "Database error", "message": str(e)}), 500

    # Роуты
    @app.route('/')
    def home():
        return "Welcome to the Massage Service API (SQLite mode)"

    @app.route('/uploads/certificates/<filename>')
    @app.route('/static/uploads/certificates/<filename>')
    def download_certificate(filename):
        return send_from_directory(certificate_folder, filename)

    @app.route('/certificates/<path:filename>')
    def serve_certificate(filename):
        return send_from_directory(certificate_folder, filename)

    @app.route('/upload_oil_image', methods=['POST'])
    @jwt_required()
    def upload_oil_image():
        from models import User

        user = db.session.get(User, get_jwt_identity())
        if user is None or user.role != 'admin':
            return jsonify({'error': 'Access denied'}), 403
        if 'image' not in request.files:
            return jsonify({'error': 'Файл не найден'}), 400

        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'Имя файла отсутствует'}), 400

        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)
            return jsonify({'image_path': f'/uploads/{filename}'}), 200
        else:
            return jsonify({'error': 'Недопустимый формат файла'}), 400

    @app.route('/clients/oils', methods=['GET'])
    def get_oils():
        oils = [
            {"id": 1, "name": "Масло Лаванды", "description": "Расслабляющее масло", "image_filename": "lavender.jpg"},
            {"id": 2, "name": "Масло Ментол", "description": "Освежающее масло", "image_filename": "menthol.jpg"},
            {"id": 3, "name": "Масло Ши", "description": "Питательное масло", "image_filename": "shea.jpg"},
            {"id": 4, "name": "Масло Арника", "description": "Помогает при ушибах и растяжениях", "image_filename": "arnica.jpg"},
            {"id": 5, "name": "Масло Жожоба", "description": "Подходит для чувствительной кожи", "image_filename": "jojoba.jpg"},
        ]
        for oil in oils:
            oil['image_url'] = url_for('static', filename=f'images/{oil["image_filename"]}', _external=True)
        return jsonify(oils)

    return app

def register_blueprints(app):
    from routes.auth import auth_bp
    from routes.admin import admin_bp
    from routes.therapists import therapists_bp
    from routes.clients import clients_bp

    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(admin_bp)
    app.register_blueprint(therapists_bp, url_prefix="/therapists")
    app.register_blueprint(clients_bp, url_prefix="/clients")

# Запуск приложения
app = create_app()

with app.app_context():
    register_blueprints(app)
    db.create_all()
    app.logger.info("Application initialized successfully")

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)