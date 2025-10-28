from flask import Flask, request, jsonify
import requests
import base64
from io import BytesIO
from flask_cors import CORS
from PIL import Image
import numpy as np

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# We are using a test image (a tree) as you know hugging face models are not working
PLACEHOLDER_IMAGE_URL = "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Tree_clip_art.svg/512px-Tree_clip_art.svg.png"

@app.route("/generate-image", methods=["POST"])
def generate_image():
    try:
        # Load image from local file
        with open("tree.jpg", "rb") as img_file:
            img_data = img_file.read()
            encoded_string = base64.b64encode(img_data).decode("utf-8")
            return jsonify({"image_base64": encoded_string})
    except Exception as e:
        print("Local image load error:", str(e))
        return jsonify({
            "error": "Image generation failed",
            "details": str(e)
        }), 500

@app.route("/convert-dot-matrix", methods=["POST"])
def convert_dot_matrix():
    data = request.get_json()
    image_base64 = data.get("image_base64")

    try:
        image_data = base64.b64decode(image_base64)
        img = Image.open(BytesIO(image_data)).convert("L")  # Convert to grayscale
        img = img.resize((50, 50))  # Resize for dot display

        matrix = np.array(img)
        dot_matrix = "\n".join(
            "".join("⬛" if px < 128 else "⬜" for px in row)
            for row in matrix
        )

        return jsonify({"dotMatrix": dot_matrix})
    except Exception as e:
        print("Dot matrix conversion error:", str(e))
        return jsonify({
            "error": "Dot matrix conversion failed",
            "details": str(e)
        }), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
  

