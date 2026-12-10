
import os
import uuid
from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5 MB maximum

UPLOAD_FOLDER = os.path.join("static", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/upload", methods=["POST"])
def upload_photo():
    if "photo" not in request.files:
        return jsonify({"success": False, "message": "Please choose a photo."}), 400

    photo = request.files["photo"]

    if photo.filename == "":
        return jsonify({"success": False, "message": "No photo selected."}), 400

    if not allowed_file(photo.filename):
        return jsonify({
            "success": False,
            "message": "Only PNG, JPG, JPEG and WEBP images are allowed."
        }), 400

    extension = secure_filename(photo.filename).rsplit(".", 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{extension}"
    save_path = os.path.join(UPLOAD_FOLDER, filename)

    photo.save(save_path)

    return jsonify({
        "success": True,
        "image_url": f"/static/uploads/{filename}",
        "message": "Photo uploaded successfully!"
    }), 200


def validate(data):
    errors = []

    if not isinstance(data, dict):
        return ["Invalid request data."]

    name = data.get("name")
    bio = data.get("bio")
    image_url = data.get("image_url")

    if not isinstance(name, str) or not name.strip():
        errors.append("Name is required.")
    elif len(name.strip()) > 60:
        errors.append("Name must not exceed 60 characters.")

    if not isinstance(bio, str) or not bio.strip():
        errors.append("Bio is required.")
    elif len(bio) > 280:
        errors.append("Bio must not exceed 280 characters.")

    uploaded_photo = (
        isinstance(image_url, str)
        and image_url.startswith("/static/uploads/")
        and ".." not in image_url
        and os.path.isfile(image_url.lstrip("/"))
    )

    https_photo = (
        isinstance(image_url, str)
        and image_url.startswith("https://")
    )

    if not (uploaded_photo or https_photo):
        errors.append(
            "Image URL must start with https:// or be a photo uploaded here."
        )

    return errors


@app.route("/profile", methods=["POST"])
def create_profile():
    data = request.get_json(silent=True)
    errors = validate(data)

    if errors:
        return jsonify({
            "success": False,
            "message": "Please correct the following errors.",
            "errors": errors
        }), 400

    profile = {
        "name": data["name"].strip(),
        "bio": data["bio"],
        "image_url": data["image_url"]
    }

    return jsonify({
        "success": True,
        "message": "Your profile has been created!",
        "profile": profile
    }), 200


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "success": False,
        "message": "Photo size must be 5 MB or less."
    }), 413


if __name__ == "__main__":
    app.run(debug=True)
