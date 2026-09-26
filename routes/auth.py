from flask import Blueprint, request, jsonify
from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token
from extensions import db, bcrypt
from models import User
import logging
from datetime import timedelta

# Настройка логирования
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

auth_bp = Blueprint('auth', __name__)
bcrypt = Bcrypt()

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        if not data:
            logger.error('No data provided in register request')
            return jsonify({'error': 'No data provided'}), 400

        email = data.get('email')
        password = data.get('password')
        name = data.get('name')

        if not all([email, password, name]):
            logger.error('Missing required fields in register request')
            return jsonify({'error': 'Email, password, and name are required'}), 400

        if User.query.filter_by(email=email).first():
            logger.error(f'Email already registered: {email}')
            return jsonify({'error': 'Email already registered'}), 400

        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
        
        new_user = User(
            email=email,
            password=hashed_password,
            name=name,
            role='client'
        )
        
        db.session.add(new_user)
        db.session.commit()

        logger.info(f'User registered successfully: {email}')
        return jsonify({
            'message': 'Registration successful',
            'user_id': new_user.id
        }), 201

    except Exception as e:
        logger.error(f'Registration error: {str(e)}', exc_info=True)
        db.session.rollback()
        return jsonify({'error': 'Internal server error'}), 500
    finally:
        db.session.close()

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        if not request.is_json:
            return jsonify({'error': 'Request must be JSON'}), 415

        data = request.get_json()
        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400

        user = User.query.filter_by(email=email).first()

        if not user or not bcrypt.check_password_hash(user.password, password):
            return jsonify({'error': 'Invalid credentials'}), 401

        access_token = create_access_token(
            identity=str(user.id),
            expires_delta=timedelta(days=7)
        )
        
        return jsonify({
            'access_token': access_token,
            'role': user.role,
            'user_id': user.id
        }), 200

    except Exception as e:
        logger.error(f'Login error: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500
    finally:
        db.session.close()