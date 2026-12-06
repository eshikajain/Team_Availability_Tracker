
from flask import Flask, render_template, jsonify, request
from pymongo import MongoClient
from bson.objectid import ObjectId
from dotenv import load_dotenv
from pathlib import Path
from datetime import datetime, timezone
import os

# Environment configuration
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env", override=True)

app = Flask(__name__)

MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    raise ValueError("MONGO_URI is missing in .env file")

client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db = client["TeamAvailabilityDB"]
users_collection = db["users"]


def now():
    return datetime.now(timezone.utc)


def serialize_user(user):
    return {
        "id": str(user["_id"]),
        "name": user.get("name", ""),
        "email": user.get("email", ""),
        "role": user.get("role", ""),
        "department": user.get("department", ""),
        "is_available": user.get("is_available", False),
        "created_at": user.get("created_at", now()).isoformat(),
        "updated_at": user.get("updated_at", now()).isoformat()
    }


# Add sample members when database is empty
def initialize_users():
    if users_collection.count_documents({}) == 0:
        current_time = now()

        sample_users = [
            {
                "name": "Aarav Sharma",
                "email": "aarav@example.com",
                "role": "Frontend Developer",
                "department": "Engineering",
                "is_available": True,
                "created_at": current_time,
                "updated_at": current_time
            },
            {
                "name": "Priya Patel",
                "email": "priya@example.com",
                "role": "Backend Developer",
                "department": "Engineering",
                "is_available": False,
                "created_at": current_time,
                "updated_at": current_time
            },
            {
                "name": "Rahul Verma",
                "email": "rahul@example.com",
                "role": "UI/UX Designer",
                "department": "Design",
                "is_available": True,
                "created_at": current_time,
                "updated_at": current_time
            },
            {
                "name": "Sneha Joshi",
                "email": "sneha@example.com",
                "role": "Data Analyst",
                "department": "Analytics",
                "is_available": True,
                "created_at": current_time,
                "updated_at": current_time
            },
            {
                "name": "Aditya Singh",
                "email": "aditya@example.com",
                "role": "Python Developer",
                "department": "Engineering",
                "is_available": False,
                "created_at": current_time,
                "updated_at": current_time
            },
            {
                "name": "Ananya Gupta",
                "email": "ananya@example.com",
                "role": "Full Stack Developer",
                "department": "Engineering",
                "is_available": True,
                "created_at": current_time,
                "updated_at": current_time
            }
        ]

        users_collection.insert_many(sample_users)


@app.route("/")
def home():
    return render_template("index.html")


# Get all members
@app.route("/api/users", methods=["GET"])
def get_users():
    users = users_collection.find().sort("created_at", -1)
    return jsonify([serialize_user(user) for user in users])


# Add a new member
@app.route("/api/users", methods=["POST"])
def add_user():
    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    role = str(data.get("role", "")).strip()
    department = str(data.get("department", "")).strip()

    if not name or not role or not department:
        return jsonify({
            "success": False,
            "message": "Name, role and department are required."
        }), 400

    current_time = now()

    user = {
        "name": name,
        "email": email,
        "role": role,
        "department": department,
        "is_available": True,
        "created_at": current_time,
        "updated_at": current_time
    }

    result = users_collection.insert_one(user)
    user["_id"] = result.inserted_id

    return jsonify({
        "success": True,
        "user": serialize_user(user)
    }), 201


# Update availability
@app.route("/api/users/<user_id>/availability", methods=["PATCH"])
def update_availability(user_id):
    if not ObjectId.is_valid(user_id):
        return jsonify({"success": False, "message": "Invalid user ID"}), 400

    data = request.get_json(silent=True) or {}
    status = data.get("is_available")

    if type(status) is not bool:
        return jsonify({
            "success": False,
            "message": "Availability must be true or false."
        }), 400

    result = users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {
            "is_available": status,
            "updated_at": now()
        }}
    )

    if result.matched_count == 0:
        return jsonify({"success": False, "message": "User not found"}), 404

    return jsonify({
        "success": True,
        "is_available": status
    })


# Edit member details
@app.route("/api/users/<user_id>", methods=["PUT"])
def edit_user(user_id):
    if not ObjectId.is_valid(user_id):
        return jsonify({"success": False, "message": "Invalid user ID"}), 400

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    role = str(data.get("role", "")).strip()
    department = str(data.get("department", "")).strip()

    if not name or not role or not department:
        return jsonify({
            "success": False,
            "message": "Name, role and department are required."
        }), 400

    result = users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {
            "name": name,
            "email": email,
            "role": role,
            "department": department,
            "updated_at": now()
        }}
    )

    if result.matched_count == 0:
        return jsonify({"success": False, "message": "User not found"}), 404

    updated_user = users_collection.find_one({"_id": ObjectId(user_id)})

    return jsonify({
        "success": True,
        "user": serialize_user(updated_user)
    })


# Delete member
@app.route("/api/users/<user_id>", methods=["DELETE"])
def delete_user(user_id):
    if not ObjectId.is_valid(user_id):
        return jsonify({"success": False, "message": "Invalid user ID"}), 400

    result = users_collection.delete_one({"_id": ObjectId(user_id)})

    if result.deleted_count == 0:
        return jsonify({"success": False, "message": "User not found"}), 404

    return jsonify({"success": True})


if __name__ == "__main__":
    initialize_users()
    app.run(debug=True)
