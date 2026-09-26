import logging
import os
from extensions import db, bcrypt
from flask import Blueprint, jsonify, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Certificate, Booking, Review, Service, Availability
from flask import send_from_directory
from datetime import datetime
from file_utils import allowed_file, secure_filename_wrapper as secure_filename 

# Настройка логирования
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

admin_bp = Blueprint("admin", __name__)

def is_admin():
    """Проверка, является ли пользователь администратором"""
    try:
        user_id = get_jwt_identity()
        if user_id is None:
            logger.warning("get_jwt_identity() returned None")
            return False

        user = User.query.get(user_id)
        if not user:
            logger.warning(f"User with ID {user_id} not found")
            return False

        return user.role == "admin"

    except Exception as e:
        logger.error(f"Error in is_admin(): {str(e)}")
        return False

@admin_bp.route("/admin/users", methods=["GET"])
@jwt_required()
def get_users():
    """Получение списка клиентов"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        users = User.query.filter_by(role='client').with_entities(
            User.id,
            User.name,
            User.email,
            User.role
        ).all()

        return jsonify([
            {"id": u.id, "name": u.name, "email": u.email, "role": u.role}
            for u in users
        ]), 200

    except Exception as e:
        logger.error(f"Error getting users list: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500

@admin_bp.route("/admin/users/<int:user_id>", methods=["DELETE"])
@jwt_required()
def delete_user(user_id):
    """Удаление пользователя"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({"error": "User not found"}), 404

        # Удаление всех связанных записей в зависимости от роли пользователя
        if user.role == 'client':
            # Для клиентов удаляем отзывы и бронирования
            Review.query.filter_by(client_id=user_id).delete()
            Booking.query.filter_by(client_id=user_id).delete()
        elif user.role == 'therapist':
            # Для массажистов удаляем больше связанных данных
            Certificate.query.filter_by(therapist_id=user_id).delete()
            Service.query.filter_by(therapist_id=user_id).delete()
            Booking.query.filter_by(therapist_id=user_id).delete()
            Review.query.filter_by(therapist_id=user_id).delete()
            Availability.query.filter_by(therapist_id=user_id).delete()

        db.session.delete(user)
        db.session.commit()

        return jsonify({"message": f"User {user_id} deleted successfully"}), 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deleting user {user_id}: {str(e)}", exc_info=True)
        return jsonify({"error": "Internal Server Error", "details": str(e)}), 500

@admin_bp.route("/admin/therapists/<int:therapist_id>/certificates", methods=["GET"])
@jwt_required()
def get_certificates(therapist_id):
    """Получение сертификатов массажиста (аналогично клиентской версии)"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        # Проверяем существует ли массажист
        therapist = User.query.filter_by(
            id=therapist_id,
            role='therapist'
        ).first()
        
        if not therapist:
            return jsonify({"error": "Therapist not found"}), 404

        # Получаем сертификаты (названия и файлы)
        certificates = db.session.query(
            Certificate.certificate_name,
            Certificate.file_path
        ).filter(
            Certificate.therapist_id == therapist_id,
            Certificate.certificate_name.isnot(None)
        ).distinct().all()

        # Формируем список сертификатов с именами и путями к файлам
        certs_list = []
        for cert_name, file_path in certificates:
            if cert_name:
                cert_data = {"certificate": cert_name}
                if file_path:
                    cert_data["file_url"] = file_path
                certs_list.append(cert_data)

        return jsonify({
            "therapist_id": therapist_id,
            "therapist_name": therapist.name,
            "certificates": certs_list
        }), 200

    except Exception as e:
        logger.error(f"Error getting certificates: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500
@admin_bp.route("/admin/therapists/<int:therapist_id>", methods=["DELETE"])
@jwt_required()
def delete_therapist(therapist_id):
    """Удаление массажиста"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        therapist = User.query.filter_by(
            id=therapist_id,
            role='therapist'
        ).first()

        if not therapist:
            return jsonify({"error": "Therapist not found"}), 404

        # Удаляем все связанные записи
        Certificate.query.filter_by(therapist_id=therapist_id).delete()
        Service.query.filter_by(therapist_id=therapist_id).delete()
        Booking.query.filter_by(therapist_id=therapist_id).delete()
        Review.query.filter_by(therapist_id=therapist_id).delete()
        
        # Обрабатываем записи availability
        from models import Availability  # Импортируем модель, если нужно
        Availability.query.filter_by(therapist_id=therapist_id).delete()

        db.session.delete(therapist)
        db.session.commit()

        return jsonify({"message": f"Therapist {therapist_id} deleted successfully"}), 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deleting therapist: {str(e)}", exc_info=True)
        return jsonify({"error": "Internal Server Error"}), 500

@admin_bp.route("/admin/bookings", methods=["GET"])
@jwt_required()
def get_bookings():
    """Получение списка бронирований"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        bookings = Booking.query.with_entities(
            Booking.id,
            Booking.client_id,
            Booking.therapist_id,
            Booking.service_id,  # Добавляем service_id
            Booking.date_time,
            Booking.status
        ).all()

        return jsonify([
            {
                "id": b.id,
                "client_id": b.client_id,
                "therapist_id": b.therapist_id,
                "service_id": b.service_id,  # Добавляем service_id
                "date_time": b.date_time.strftime('%Y-%m-%d %H:%M:%S') if b.date_time else None,
                "status": b.status
            }
            for b in bookings
        ]), 200

    except Exception as e:
        logger.error(f"Error getting bookings: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500

@admin_bp.route("/admin/reviews", methods=["GET"])
@jwt_required()
def get_reviews():
    """Получение списка отзывов"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        reviews = Review.query.with_entities(
            Review.id,
            Review.client_id,
            Review.therapist_id,
            Review.rating,
            Review.comment,
            Review.created_at
        ).all()

        return jsonify([
            {
                "id": r.id,
                "client_id": r.client_id,
                "therapist_id": r.therapist_id,
                "rating": r.rating,
                "comment": r.comment,
                "created_at": r.created_at.strftime('%Y-%m-%d %H:%M:%S') if r.created_at else None
            }
            for r in reviews
        ]), 200

    except Exception as e:
        logger.error(f"Error getting reviews: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500

@admin_bp.route("/admin/services", methods=["GET"])
@jwt_required()
def get_services():
    """Получение списка услуг"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        services = Service.query.with_entities(
            Service.id,
            Service.therapist_id,
            Service.name,
            Service.description,
            Service.price
        ).all()

        return jsonify([
            {
                "id": s.id,
                "therapist_id": s.therapist_id,
                "name": s.name,
                "description": s.description,
                "price": float(s.price) if s.price else 0
            }
            for s in services
        ]), 200

    except Exception as e:
        logger.error(f"Error getting services: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500

@admin_bp.route("/admin/therapists", methods=["GET"])
@jwt_required()
def get_therapists():
    """Получение списка массажистов"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        therapists = User.query.filter_by(role='therapist').with_entities(
            User.id,
            User.name,
            User.email
        ).all()

        return jsonify([
            {"id": t.id, "name": t.name, "email": t.email}
            for t in therapists
        ]), 200

    except Exception as e:
        logger.error(f"Error getting therapists list: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500
@admin_bp.route("/admin/bookings/<int:booking_id>", methods=["DELETE"])
@jwt_required()
def delete_booking(booking_id):
    """Удаление бронирования"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        booking = Booking.query.get(booking_id)
        if not booking:
            return jsonify({"error": "Booking not found"}), 404

        db.session.delete(booking)
        db.session.commit()

        return jsonify({"message": f"Booking {booking_id} deleted"}), 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deleting booking: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500
@admin_bp.route("/admin/reviews/<int:review_id>", methods=["DELETE"])
@jwt_required()
def delete_review(review_id):
    """Удаление отзыва"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        review = Review.query.get(review_id)
        if not review:
            return jsonify({"error": "Review not found"}), 404

        db.session.delete(review)
        db.session.commit()

        return jsonify({"message": f"Review {review_id} deleted"}), 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deleting review: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500
@admin_bp.route("/admin/therapists/register", methods=["POST"])
@jwt_required()
def register_therapist():
    """Регистрация нового массажиста администратором"""
    if not is_admin():
        return jsonify({"error": "Access denied"}), 403

    try:
        data = request.get_json()
        name = data.get("name")
        email = data.get("email")
        password = data.get("password")
        address = data.get("address")

        if not all([name, email, password]):
            return jsonify({"error": "Missing required fields"}), 400

        if User.query.filter_by(email=email).first():
            return jsonify({"error": "Email already exists"}), 400

        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')

        new_therapist = User(
            name=name,
            email=email,
            role="therapist",
            password=hashed_password
        )

        db.session.add(new_therapist)
        db.session.flush()  # Получаем ID нового пользователя

        # Создаем базовую услугу с адресом
        if address:
            new_service = Service(
                therapist_id=new_therapist.id,
                name="Основная услуга",
                description="Автоматически созданная услуга",
                price=0,
                duration=60,
                address=address
            )
            db.session.add(new_service)

        # Добавляем стандартное расписание (5 рабочих дней, с 9:00 до 18:00)
        working_days = ['1', '2', '3', '4', '5']  # Пн-Пт
        start_time = datetime.strptime('09:00', '%H:%M').time()
        end_time = datetime.strptime('18:00', '%H:%M').time()

        for day in working_days:
            new_availability = Availability(
                therapist_id=new_therapist.id,
                day_of_week=day,
                available_from=start_time,
                available_to=end_time
            )
            db.session.add(new_availability)

        db.session.commit()

        return jsonify({
            "message": "Therapist registered successfully",
            "id": new_therapist.id
        }), 201

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error registering therapist: {str(e)}", exc_info=True)
        return jsonify({"error": "Internal Server Error"}), 500
