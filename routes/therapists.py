import os
import logging
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from datetime import datetime
from models import User, Certificate, Booking, Review, Service
from extensions import db
from utils import is_therapist

# Настройка логирования
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Создание Blueprint
therapists_bp = Blueprint("therapists", __name__, url_prefix="/therapists")

# Конфигурация загрузки файлов
ALLOWED_EXTENSIONS = {"pdf", "jpg", "jpeg", "png"}

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

def send_notification(client_id, message):
    logger.info(f"Sending notification to client {client_id}: {message}")

@therapists_bp.route("/certificates", methods=["POST"])
@jwt_required()
def upload_certificate():
    therapist_id = get_jwt_identity()
    
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    if "file" not in request.files:
        return jsonify({"error": "No file part"}), 400

    file = request.files["file"]
    certificate_name = request.form.get("certificate_name")

    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        file_path = f"static/uploads/certificates/{filename}"
        file.save(os.path.join(current_app.config["UPLOAD_FOLDER"], "certificates", filename))

        try:
            new_certificate = Certificate(
                therapist_id=therapist_id,
                certificate_name=certificate_name,
                file_path=file_path,
                date_issued=datetime.utcnow().date()
            )
            
            db.session.add(new_certificate)
            db.session.commit()
            
            return jsonify({
                "message": "Certificate uploaded successfully",
                "file_path": file_path
            }), 201
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error uploading certificate: {e}")
            return jsonify({"error": "Internal server error"}), 500
    else:
        return jsonify({"error": "Invalid file type"}), 400

@therapists_bp.route("/bookings", methods=["GET"])
@jwt_required()
def get_bookings():
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        bookings = Booking.query.filter_by(therapist_id=therapist_id).all()
        
        return jsonify([{
            "id": b.id,
            "client_id": b.client_id,
            "service_id": b.service_id,
            "date_time": b.date_time.isoformat() if b.date_time else None,
            "status": b.status
        } for b in bookings]), 200
    except Exception as e:
        logger.error(f"Error fetching bookings: {e}")
        return jsonify({"error": "Internal server error"}), 500

@therapists_bp.route("/bookings/<int:booking_id>/confirm", methods=["PUT"])
@jwt_required()
def confirm_booking(booking_id):
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        booking = Booking.query.filter_by(
            id=booking_id,
            therapist_id=therapist_id
        ).first()

        if not booking:
            return jsonify({"error": "Booking not found"}), 404

        booking.status = 'confirmed'
        db.session.commit()

        send_notification(booking.client_id, "Ваше бронирование подтверждено!")
        return jsonify({"message": "Booking confirmed"}), 200
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error confirming booking: {e}")
        return jsonify({"error": "Internal server error"}), 500

@therapists_bp.route("/bookings/<int:booking_id>/cancel", methods=["PUT"])
@jwt_required()
def cancel_booking(booking_id):
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        booking = Booking.query.filter_by(
            id=booking_id,
            therapist_id=therapist_id
        ).first()

        if not booking:
            return jsonify({"error": "Booking not found"}), 404

        booking.status = 'cancelled'
        db.session.commit()

        return jsonify({"message": "Booking cancelled"}), 200
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error canceling booking: {e}")
        return jsonify({"error": "Internal server error"}), 500

@therapists_bp.route("/services", methods=["POST"])
@jwt_required()
def add_service():
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    data = request.get_json()
    required_fields = ["name", "description", "price", "duration"]
    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    try:
        # Получаем последнюю услугу этого терапевта для копирования адреса
        last_service = Service.query.filter_by(therapist_id=therapist_id)\
                                  .order_by(Service.created_at.desc())\
                                  .first()

        new_service = Service(
            therapist_id=therapist_id,
            name=data["name"],
            description=data["description"],
            price=data["price"],
            duration=data["duration"],
            address=last_service.address if last_service else None,
            is_active=True
        )
        
        db.session.add(new_service)
        db.session.commit()
        
        return jsonify({"message": "Service added successfully"}), 201
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error adding service: {e}")
        return jsonify({"error": "Internal server error"}), 500

@therapists_bp.route("/services/<int:service_id>", methods=["PUT"])
@jwt_required()
def update_service(service_id):
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    try:
        service = Service.query.filter_by(
            id=service_id,
            therapist_id=therapist_id
        ).first()

        if not service:
            return jsonify({"error": "Service not found"}), 404

        # Обновляем только разрешенные поля
        if "name" in data:
            service.name = str(data["name"])
        if "description" in data:
            service.description = str(data["description"])
        if "price" in data:
            try:
                service.price = float(data["price"])
            except (ValueError, TypeError):
                return jsonify({"error": "Invalid price format"}), 400
        if "duration" in data:
            try:
                service.duration = int(data["duration"])
            except (ValueError, TypeError):
                return jsonify({"error": "Invalid duration format"}), 400
        
        db.session.commit()
        return jsonify({"message": "Service updated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error updating service: {str(e)}")
        return jsonify({"error": str(e)}), 500

@therapists_bp.route("/services/<int:service_id>/delete", methods=["DELETE"])
@jwt_required()
def delete_service(service_id):
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        service = Service.query.filter_by(
            id=service_id,
            therapist_id=therapist_id
        ).first()

        if not service:
            return jsonify({"error": "Service not found or access denied"}), 404

        db.session.delete(service)
        db.session.commit()

        return jsonify({"message": "Service deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deleting service: {e}")
        return jsonify({"error": "Internal server error"}), 500

@therapists_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_therapist_profile():
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        therapist = User.query.get(therapist_id)
        if not therapist:
            return jsonify({"error": "Profile not found"}), 404
        
        return jsonify({
            "id": therapist.id,
            "name": therapist.name,
            "email": therapist.email,
            "role": therapist.role,
            "address": therapist.address  # Добавляем адрес в ответ
        }), 200
    except Exception as e:
        logger.error(f"Error fetching therapist profile: {e}")
        return jsonify({"error": "Internal server error"}), 500

@therapists_bp.route("/services", methods=["GET"])
@jwt_required()
def get_therapist_services():
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        services = Service.query.filter_by(therapist_id=therapist_id).all()
        
        return jsonify([{
            "id": s.id,
            "name": s.name,
            "description": s.description,
            "price": float(s.price) if s.price else 0,
            "duration": s.duration,
            "address": s.address
        } for s in services]), 200
    except Exception as e:
        logger.error(f"Error fetching services: {e}")
        return jsonify({"error": "Internal server error"}), 500

@therapists_bp.route("/certificates", methods=["GET"])
@jwt_required()
def get_therapist_certificates():
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        certificates = Certificate.query.filter_by(therapist_id=therapist_id).all()
        
        return jsonify([{
            "id": c.id,
            "certificate_name": c.certificate_name,
            "file_path": c.file_path,
            "full_url": f"/{c.file_path.replace(os.sep, '/')}" if c.file_path else None,
            "date_issued": c.date_issued.isoformat() if c.date_issued else None
        } for c in certificates]), 200
    except Exception as e:
        logger.error(f"Error fetching certificates: {e}")
        return jsonify({"error": "Internal server error"}), 500

@therapists_bp.route('/certificates/<int:certificate_id>/delete', methods=['DELETE'])
@jwt_required()
def delete_certificate(certificate_id):
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        certificate = Certificate.query.filter_by(
            id=certificate_id,
            therapist_id=therapist_id
        ).first()

        if not certificate:
            return jsonify({"error": "Certificate not found"}), 404

        if certificate.file_path:
            filename = certificate.file_path.replace("\\", "/").rsplit("/", 1)[-1]
            if filename not in {"", ".", ".."}:
                path = os.path.join(current_app.config["UPLOAD_FOLDER"], "certificates", filename)
                if os.path.isfile(path):
                    os.remove(path)

        db.session.delete(certificate)
        db.session.commit()
        
        return jsonify({"message": "Certificate deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deleting certificate: {e}")
        return jsonify({"error": "Internal server error"}), 500
    
@therapists_bp.route("/reviews", methods=["GET"])
@jwt_required()
def get_therapist_reviews():
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        reviews = Review.query.filter_by(therapist_id=therapist_id).all()
        
        return jsonify([{
            "id": r.id,
            "client_id": r.client_id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat() if r.created_at else None
        } for r in reviews]), 200
    except Exception as e:
        logger.error(f"Error fetching reviews: {e}")
        return jsonify({"error": "Internal server error"}), 500
@therapists_bp.route("/clients", methods=["GET"])
@jwt_required()
def get_clients():
    therapist_id = get_jwt_identity()
    if not is_therapist(therapist_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        # Получаем всех клиентов, которые когда-либо бронировали этого терапевта
        bookings = Booking.query.filter_by(therapist_id=therapist_id).all()
        client_ids = {b.client_id for b in bookings}
        
        # Получаем информацию о клиентах
        clients = User.query.filter(User.id.in_(client_ids)).all()
        
        return jsonify([{
            "id": c.id,
            "name": c.name,
            "email": c.email
        } for c in clients]), 200
    except Exception as e:
        logger.error(f"Error fetching clients: {e}")
        return jsonify({"error": "Internal server error"}), 500