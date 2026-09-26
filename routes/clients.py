import logging
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta, time, date
from dateutil import rrule
from sqlalchemy import func, and_, or_, cast, Date
from sqlalchemy.sql import text
from extensions import db
from models import User, Service, Booking, Review, Oil, Availability, Certificate
from utils import is_client

# Настройка логирования
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Создание Blueprint
clients_bp = Blueprint("clients", __name__, url_prefix="/clients")

def send_notification(therapist_id, message):
    """Отправка уведомления терапевту (заглушка)"""
    logger.info(f"Sending notification to therapist {therapist_id}: {message}")

@clients_bp.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    response.headers.add('Access-Control-Allow-Credentials', 'true')
    return response

@clients_bp.route("/therapists", methods=["GET"])
@jwt_required()
def get_therapists():
    try:
        service_id = request.args.get('service_id')
        
        # Базовый запрос для получения терапевтов
        query = db.session.query(
            User.id,
            User.name,
            func.coalesce(func.avg(Review.rating), 0).label('rating'),
            func.count(Review.id).label('review_count')
        ).outerjoin(
            Review, User.id == Review.therapist_id
        ).filter(
            User.role == 'therapist'
        )
        
        if service_id:
            query = query.join(
                Service, and_(
                    User.id == Service.therapist_id,
                    Service.id == service_id
                )
            )
        
        therapists = query.group_by(User.id, User.name).all()
        
        # Получаем специализации и сертификаты
        result = []
        for therapist in therapists:
            therapist_data = {
                "id": therapist[0],
                "name": therapist[1],
                "rating": float(therapist[2]),
                "review_count": therapist[3],
                "specializations": [],
                "certificates": []
            }
            
            # Специализации
            specs = db.session.query(
                Service.name
            ).filter(
                Service.therapist_id == therapist[0],
                Service.name.isnot(None)
            ).distinct().all()
            
            therapist_data["specializations"] = list({s[0] for s in specs if s[0]})
            
            # Сертификаты
            certs = db.session.query(
                Certificate.certificate_name
            ).filter(
                Certificate.therapist_id == therapist[0],
                Certificate.certificate_name.isnot(None)
            ).distinct().all()
            
            therapist_data["certificates"] = list({c[0] for c in certs if c[0]})
            
            result.append(therapist_data)
            
        return jsonify(result), 200
    except Exception as e:
        logger.error(f"Error fetching therapists: {str(e)}")
        return jsonify({"error": str(e)}), 500

@clients_bp.route("/bookings", methods=["POST"])
@jwt_required()
def book_service():
    client_id = str(get_jwt_identity())

    if not is_client(client_id):
        return jsonify({"error": "Access denied"}), 403

    if not request.is_json:
        return jsonify({"error": "Invalid request format. Expected JSON"}), 415

    data = request.get_json()
    therapist_id = data.get("therapist_id")
    service_id = data.get("service_id")
    oil_id = data.get("oil_id")
    duration = data.get("duration")
    date_time_str = data.get("date_time")

    if not all([therapist_id, service_id, oil_id, duration, date_time_str]):
        return jsonify({"error": "Missing required fields"}), 400

    try:
        duration = int(duration)
        date_time = datetime.strptime(date_time_str, "%Y-%m-%d %H:%M:%S")
        day_of_week = str((date_time.weekday() + 1) % 7)

        # Проверка доступности терапевта
        availability = Availability.query.filter_by(
            therapist_id=therapist_id,
            day_of_week=day_of_week
        ).all()

        if not availability:
            return jsonify({"error": "Therapist has no availability on that day"}), 400

        # Проверка доступности времени
        start_time = date_time.time()
        end_time = (datetime.combine(date_time.date(), start_time) + timedelta(minutes=duration)).time()

        is_available = False
        for avail in availability:
            if avail.available_from <= start_time and end_time <= avail.available_to:
                is_available = True
                break

        if not is_available:
            return jsonify({"error": "Therapist is not available at the selected time"}), 400

        # Создание бронирования
        new_booking = Booking(
            client_id=client_id,
            therapist_id=therapist_id,
            service_id=service_id,
            oil_id=oil_id,
            duration=duration,
            date_time=date_time,
            status='pending'
        )
        
        db.session.add(new_booking)
        db.session.commit()

        send_notification(therapist_id, "У вас новое бронирование!")
        return jsonify({"message": "Booking created successfully"}), 201

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error booking service: {e}")
        return jsonify({"error": "Internal server error", "details": str(e)}), 500

@clients_bp.route("/bookings", methods=["GET"])
@jwt_required()
def get_client_bookings():
    client_id = str(get_jwt_identity())
    
    if not is_client(client_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        bookings = db.session.query(
            Booking,
            Service,
            User,
            Oil
        ).join(
            Service, Booking.service_id == Service.id
        ).join(
            User, Booking.therapist_id == User.id
        ).join(
            Oil, Booking.oil_id == Oil.id
        ).filter(
            Booking.client_id == client_id
        ).order_by(
            Booking.date_time.desc()
        ).all()

        result = []
        for booking, service, therapist, oil in bookings:
            result.append({
                "id": booking.id,
                "date_time": booking.date_time.strftime('%Y-%m-%d %H:%M:%S'),
                "status": booking.status,
                "duration": booking.duration,
                "service_id": service.id,
                "service_name": service.name,
                "service_description": service.description,
                "service_price": float(service.price),
                "service_address": service.address,
                "therapist_name": therapist.name,
                "oil_name": oil.name,
                "oil_description": oil.description
            })

        return jsonify(result), 200

    except Exception as e:
        logger.error(f"Error fetching bookings: {e}")
        return jsonify({"error": "Internal server error", "details": str(e)}), 500

@clients_bp.route("/therapists/<int:therapist_id>/reviews", methods=["GET"])
@jwt_required()
def get_therapist_reviews(therapist_id):
    try:
        # Общее количество отзывов
        total_reviews = db.session.query(
            func.count(Review.id)
        ).filter(
            Review.therapist_id == therapist_id
        ).scalar()

        # Детали отзывов
        reviews = db.session.query(
            Review,
            User,
            Service
        ).join(
            User, Review.client_id == User.id
        ).join(
            Service, Review.service_id == Service.id
        ).filter(
            Review.therapist_id == therapist_id
        ).order_by(
            Review.created_at.desc()
        ).all()

        result = {
            "total_reviews": total_reviews,
            "reviews": [
                {
                    "id": review.id,
                    "rating": review.rating,
                    "comment": review.comment,
                    "created_at": review.created_at.strftime('%Y-%m-%d %H:%M:%S') if review.created_at else None,
                    "client_name": user.name,
                    "service_name": service.name
                }
                for review, user, service in reviews
            ]
        }

        return jsonify(result), 200

    except Exception as e:
        logger.error(f"Error fetching therapist reviews: {str(e)}")
        return jsonify({"error": str(e)}), 500

@clients_bp.route("/all-reviews", methods=["GET"])
@jwt_required()
def get_all_reviews_system():
    client_id = str(get_jwt_identity())

    if not is_client(client_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        reviews = db.session.query(
            Review,
            User,
            Service
        ).outerjoin(
            User, Review.client_id == User.id
        ).outerjoin(
            Service, Review.service_id == Service.id
        ).order_by(
            Review.created_at.desc()
        ).all()

        if not reviews:
            return jsonify({"message": "No reviews found in system"}), 404

        return jsonify({
            "reviews": [
                {
                    "id": review.id,
                    "rating": review.rating,
                    "service_id": review.service_id,
                    "therapist_id": review.therapist_id,
                    "client_id": review.client_id,
                    "comment": review.comment,
                    "created_at": review.created_at.strftime('%Y-%m-%d %H:%M:%S') if review.created_at else None,
                    "client_name": user.name if user else None,
                    "service_name": service.name if service else None
                }
                for review, user, service in reviews
            ]
        }), 200

    except Exception as e:
        logger.error(f"Error fetching all reviews: {e}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

@clients_bp.route("/reviews", methods=["GET"])
@jwt_required()
def get_client_reviews():
    client_id = str(get_jwt_identity())

    if not is_client(client_id):
        return jsonify({"error": "Access denied"}), 403

    try:
        reviews = db.session.query(
            Review,
            User,
            Service
        ).join(
            User, Review.client_id == User.id
        ).join(
            Service, Review.service_id == Service.id
        ).filter(
            Review.client_id == client_id
        ).order_by(
            Review.created_at.desc()
        ).all()

        if not reviews:
            return jsonify({"message": "No reviews found"}), 404

        return jsonify({
            "reviews": [
                {
                    "id": review.id,
                    "rating": review.rating,
                    "service_id": review.service_id,
                    "therapist_id": review.therapist_id,
                    "comment": review.comment,
                    "created_at": review.created_at.strftime('%Y-%m-%d %H:%M:%S') if review.created_at else None,
                    "client_name": user.name,
                    "service_name": service.name
                }
                for review, user, service in reviews
            ]
        }), 200

    except Exception as e:
        logger.error(f"Error fetching reviews: {e}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

@clients_bp.route("/services/search", methods=["GET"])
def search_services():
    try:
        service_type = request.args.get("type")
        min_price = request.args.get("min_price", type=int)
        max_price = request.args.get("max_price", type=int)
        min_rating = request.args.get("min_rating", type=float)
        location = request.args.get("location")

        query = db.session.query(
            Service.id,
            Service.name,
            Service.description,
            Service.price,
            Service.address,
            func.coalesce(func.avg(Review.rating), 0).label('avg_rating')
        ).outerjoin(
            Review, Service.id == Review.service_id
        ).filter(
            Service.is_active == True
        )

        if service_type:
            query = query.filter(Service.type == service_type)
        if min_price:
            query = query.filter(Service.price >= min_price)
        if max_price:
            query = query.filter(Service.price <= max_price)
        if location:
            query = query.filter(Service.address.like(f"%{location}%"))

        query = query.group_by(
            Service.id,
            Service.name,
            Service.description,
            Service.price,
            Service.address
        )

        if min_rating:
            query = query.having(func.coalesce(func.avg(Review.rating), 0) >= min_rating)

        services = query.all()

        return jsonify([
            {
                "id": s[0],
                "name": s[1],
                "description": s[2],
                "price": float(s[3]),
                "address": s[4],
                "average_rating": float(s[5]) if s[5] else 0
            }
            for s in services
        ]), 200

    except Exception as e:
        logger.error(f"Error searching services: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@clients_bp.route("/services", methods=["GET"])
@jwt_required()
def get_services():
    try:
        services = Service.query.with_entities(
            Service.id,
            Service.name,
            Service.description,
            Service.price
        ).all()

        return jsonify([{
            "id": s.id,
            "name": s.name,
            "description": s.description,
            "price": float(s.price) if s.price else 0
        } for s in services]), 200

    except Exception as e:
        logger.error(f"Error fetching services: {e}")
        return jsonify({"error": "Internal server error"}), 500

@clients_bp.route("/oils", methods=["GET"])
@jwt_required()
def get_oils():
    try:
        oils = Oil.query.with_entities(
            Oil.id,
            Oil.name,
            Oil.description
        ).all()

        return jsonify([{
            "id": o.id,
            "name": o.name,
            "description": o.description
        } for o in oils]), 200

    except Exception as e:
        logger.error(f"Error fetching oils: {e}")
        return jsonify({"error": "Internal server error"}), 500

@clients_bp.route("/services/unique", methods=["GET"])
def get_unique_services():
    try:
        query = text("""
            SELECT 
                MIN(id) as id,
                TRIM(name) as base_name,
                description,
                MIN(price) as min_price,
                MIN(duration) as min_duration,
                COUNT(DISTINCT therapist_id) as therapist_count
            FROM services
            WHERE is_active = TRUE
            GROUP BY TRIM(name), description
            ORDER BY base_name
        """)
        result = db.session.execute(query)
        
        services = [{
            "id": row[0],
            "base_name": row[1],
            "description": row[2],
            "price": float(row[3]) if row[3] else 0,
            "duration": row[4],
            "therapist_count": row[5]
        } for row in result]
        
        return jsonify(services)
        
    except Exception as e:
        logger.error(f"Error fetching unique services: {str(e)}")
        return jsonify({"error": str(e)}), 500

@clients_bp.route("/therapists/<int:therapist_id>/availability", methods=["GET"])
@jwt_required()
def get_availability(therapist_id):
    try:
        client_id = str(get_jwt_identity())
        if not is_client(client_id):
            return jsonify({"error": "Access denied"}), 403

        # Параметры запроса
        req_date_from = request.args.get('date_from', datetime.now().strftime('%Y-%m-%d'))
        req_date_to = request.args.get('date_to', (datetime.now() + timedelta(days=7)).strftime('%Y-%m-%d'))
        
        try:
            duration = int(request.args.get('duration', 60))
            duration = max(60, min(duration, 180))
        except ValueError:
            return jsonify({"error": "Invalid duration value"}), 400

        # Проверка дат
        try:
            date_from = datetime.strptime(req_date_from, '%Y-%m-%d').date()
            date_to = datetime.strptime(req_date_to, '%Y-%m-%d').date()
            if date_to < date_from:
                return jsonify({"error": "End date must be after start date"}), 400
        except ValueError:
            return jsonify({"error": "Invalid date format. Use YYYY-MM-DD"}), 400

        # Проверка существования терапевта
        therapist = User.query.filter_by(
            id=therapist_id,
            role='therapist'
        ).first()
        
        if not therapist:
            return jsonify({"error": "Therapist not found"}), 404

        # Получаем расписание
        schedule = Availability.query.filter_by(
            therapist_id=therapist_id
        ).order_by(
            Availability.day_of_week,
            Availability.available_from
        ).all()

        # Получаем занятые слоты
        booked_slots = db.session.query(
            Booking.date_time,
            Booking.duration
        ).filter(
            Booking.therapist_id == therapist_id,
            Booking.status.notin_(['cancelled', 'rejected']),
            Booking.date_time.between(
                datetime.combine(date_from, time.min),
                datetime.combine(date_to, time.max)
            )
        ).all()

        # Преобразуем занятые слоты в словарь
        booked_slots_dict = {}
        for slot in booked_slots:
            date_str = slot.date_time.strftime('%Y-%m-%d')
            start_time = slot.date_time.time()
            end_time = (datetime.combine(slot.date_time.date(), start_time) + 
                       timedelta(minutes=slot.duration)).time()
            
            if date_str not in booked_slots_dict:
                booked_slots_dict[date_str] = []
            
            booked_slots_dict[date_str].append({
                'start': start_time.strftime('%H:%M'),
                'end': end_time.strftime('%H:%M')
            })

        # Генерация доступных слотов
        available_slots = []
        current_date = date_from

        while current_date <= date_to:
            day_of_week = str((current_date.weekday() + 1) % 7)
            day_schedule = [s for s in schedule if s.day_of_week == day_of_week]

            for day in day_schedule:
                try:
                    available_from = day.available_from
                    available_to = day.available_to

                    current_time = datetime.combine(current_date, available_from)
                    end_time = datetime.combine(current_date, available_to)

                    while current_time + timedelta(minutes=duration) <= end_time:
                        slot_end = current_time + timedelta(minutes=duration)
                        date_str = current_date.strftime('%Y-%m-%d')
                        is_available = True

                        if date_str in booked_slots_dict:
                            for booked in booked_slots_dict[date_str]:
                                booked_start = datetime.strptime(booked['start'], '%H:%M').time()
                                booked_end = datetime.strptime(booked['end'], '%H:%M').time()
                                current_slot_start = current_time.time()
                                current_slot_end = slot_end.time()

                                if not (current_slot_end <= booked_start or current_slot_start >= booked_end):
                                    is_available = False
                                    break

                        if is_available:
                            slot_key = f"{date_str}_{current_time.strftime('%H:%M')}"
                            if not any(s['key'] == slot_key for s in available_slots):
                                available_slots.append({
                                    'key': slot_key,
                                    'date': date_str,
                                    'start_time': current_time.strftime('%H:%M'),
                                    'end_time': slot_end.strftime('%H:%M'),
                                    'duration': duration
                                })

                        current_time = slot_end
                except Exception as e:
                    logger.warning(f"Time processing error: {str(e)}")
                    continue

            current_date += timedelta(days=1)

        available_slots.sort(key=lambda x: (x['date'], x['start_time']))

        return jsonify({
            "therapist_id": therapist_id,
            "date_from": req_date_from,
            "date_to": req_date_to,
            "duration": duration,
            "available_slots": available_slots
        }), 200

    except Exception as e:
        logger.error(f"Error getting availability: {str(e)}", exc_info=True)
        return jsonify({
            "error": "Internal server error",
            "details": str(e)
        }), 500

@clients_bp.route("/therapists/location", methods=["GET"])
@jwt_required()
def get_therapist_location():
    try:
        therapist_id = request.args.get('therapist_id', type=int)

        if not therapist_id:
            return jsonify({'error': 'therapist_id is required'}), 400

        service = Service.query.filter_by(
            therapist_id=therapist_id,
            is_active=True
        ).first()

        if service:
            return jsonify({
                'lat': float(service.latitude) if service.latitude else 47.2362,
                'lng': float(service.longitude) if service.longitude else 38.8969,
                'address': service.address or "Address not specified"
            })

        return jsonify({
            'lat': 47.2362,
            'lng': 38.8969,
            'address': "Default address"
        })

    except Exception as e:
        logger.error(f"Error getting location: {str(e)}")
        return jsonify({
            'lat': 47.2362,
            'lng': 38.8969,
            'address': f"Server error: {str(e)}"
        }), 500

@clients_bp.route("/therapists/<int:therapist_id>/reviews", methods=["POST"])
@jwt_required()
def create_therapist_review(therapist_id):
    client_id = str(get_jwt_identity())
    
    if not is_client(client_id):
        return jsonify({"error": "Access denied"}), 403

    data = request.get_json()
    rating = data.get("rating")
    comment = data.get("comment")

    if not all([rating, comment]):
        return jsonify({"error": "Missing required fields"}), 400

    try:
        # Находим первую активную услугу терапевта
        service = Service.query.filter_by(
            therapist_id=therapist_id,
            is_active=True
        ).first()

        if not service:
            return jsonify({"error": "Therapist has no active services"}), 400

        new_review = Review(
            client_id=client_id,
            therapist_id=therapist_id,
            service_id=service.id,
            rating=rating,
            comment=comment
        )
        
        db.session.add(new_review)
        db.session.commit()

        return jsonify({"message": "Review created successfully"}), 201

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating review: {str(e)}")
        return jsonify({"error": str(e)}), 500

@clients_bp.route("/therapists/by-service", methods=["GET"])
@jwt_required()
def get_therapists_by_service():
    service_id = request.args.get('service_id')
    
    if not service_id:
        return jsonify({"error": "service_id parameter is required"}), 400

    try:
        therapists = db.session.query(
            User.id,
            User.name,
            func.coalesce(func.avg(Review.rating), 0).label('rating'),
            func.count(Review.id).label('review_count')
        ).join(
            Service, 
            and_(
                User.id == Service.therapist_id,
                Service.id == service_id
            )
        ).outerjoin(
            Review, 
            User.id == Review.therapist_id
        ).filter(
            User.role == 'therapist'
        ).group_by(
            User.id,
            User.name
        ).all()

        result = [{
            "id": t[0],
            "name": t[1],
            "rating": float(t[2]),
            "review_count": t[3]
        } for t in therapists]

        return jsonify(result), 200
    except Exception as e:
        logger.error(f"Error fetching therapists by service: {str(e)}")
        return jsonify({"error": str(e)}), 500