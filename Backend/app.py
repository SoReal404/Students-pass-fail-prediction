from flask import Flask, request, jsonify
import joblib
import numpy as np
from flask_cors import CORS
import pandas as pd
import requests

app = Flask(__name__)
CORS(app)

df = pd.read_csv("data.csv")

# Load trained model
model = joblib.load("model.pkl")

numerical_cols = ['hours_studied', 'sleep_hours', 'attendance_percent', 'previous_scores', 'exam_score']

scaler_params = {
    col: {"mean": df[col].mean(), "std": df[col].std()}
    for col in numerical_cols
}

def standard_scaler_input(data_dict, scaler_params):
    scaled = []
    for col in numerical_cols:
        mean = scaler_params[col]["mean"]
        std = scaler_params[col]["std"]
        scaled_value = (data_dict[col] - mean) / std if std != 0 else 0.0
        scaled.append(scaled_value)
    return np.array(scaled).reshape(1, -1)

# ========== Prediction API ==========
@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    try:
        X_scaled = standard_scaler_input(data, scaler_params)
        prediction = model.predict(X_scaled)[0]
        result = "Success" if prediction == 1 else "Fail"
        return jsonify({"prediction": int(prediction), "result": result})
    except Exception as e:
        print(" Prediction error:", e)
        return jsonify({"error": str(e)}), 400


GEMINI_API_KEY = "AIzaSyC5CU9GB1wyrH7U4WaXyLvsLgeZdqZxuGE"
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.json
        user_message = data.get("message", "")

        payload = {
            "contents": [
                {"parts": [{"text": user_message}]}
            ]
        }

        response = requests.post(
            GEMINI_URL,
            params={"key": GEMINI_API_KEY},
            json=payload,
            headers={"Content-Type": "application/json"},
        )

        if response.status_code != 200:
            print(" Gemini API error:", response.text)
            return jsonify({"error": "Gemini API error", "details": response.text}), 500

        result = response.json()
 
        reply = result["candidates"][0]["content"]["parts"][0]["text"]

        return jsonify({"reply": reply})

    except Exception as e:
        print(" Chatbot error:", e)
        return jsonify({"error": str(e)}), 400


if __name__ == "__main__":
    app.run(debug=True)
