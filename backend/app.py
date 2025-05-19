from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from models import DiseasePredictor
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from io import BytesIO
from reportlab.platypus import Image
from flask import make_response
import random
import copy
from datetime import datetime, timedelta
import numpy as np
import os
import matplotlib
matplotlib.use('Agg')  # Desactiva GUI para evitar errores con Flask

import matplotlib.pyplot as plt
app = Flask(__name__)

# Configuración COMPLETA de CORS
CORS(app, resources={
    r"/predict": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173", "https://dapper-stroopwafel-e3e728.netlify.app"],
        "methods": ["POST"],
        "allow_headers": ["Content-Type"]
    },
    r"/generate-pdf": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173", "https://dapper-stroopwafel-e3e728.netlify.app"],
        "methods": ["POST"],
        "allow_headers": ["Content-Type"]
    },
    r"/recovery_plot": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173", "https://dapper-stroopwafel-e3e728.netlify.app"],
        "methods": ["POST"],
        "allow_headers": ["Content-Type"]
    },
    r"/disease_prediction_plot": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173", "https://dapper-stroopwafel-e3e728.netlify.app"],
        "methods": ["POST"],
        "allow_headers": ["Content-Type"]
    },
})

# Inicializar modelos
predictor = DiseasePredictor()

@app.route('/predict', methods=['POST', 'OPTIONS'])
def predict():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()

    data = request.json
    print("Datos recibidos del frontend:", data)

    symptoms = data.get('symptoms', {})
    user_info = data.get('userInfo', {})  # <-- EXTRAER userInfo correctamente

    try:
        predictions = {
            'diabetes': predictor.predict_diabetes(symptoms),
            'cancer': predictor.predict_cancer(symptoms),
            'heart_disease': predictor.predict_heart_disease(symptoms, user_info)  # <-- PASAR user_info
        }
        return _corsify_actual_response(jsonify(predictions))
        print("Prediccioneeee", predictions)
    except Exception as e:
        return _corsify_actual_response(jsonify({'error': str(e)}), 500)
# Simulación de 7 días de predicciones

@app.route('/disease_prediction_plot', methods=['POST'])
def disease_prediction_plot():
    data = request.get_json()
    print('INFORMACION', data)
    try:
        pred_diabetes = float(data['predictions']['diabetes']['probability']) / 100
        pred_cancer = float(data['predictions']['cancer']['probability']) / 100
        pred_heart = float(data['predictions']['heart_disease']['probability']) / 100
    except Exception as e:
        return jsonify({'error': f'Valores inválidos: {str(e)}'}), 400

    def simulate_prediction_series(base_value, daily_change=0.01):
        return [round(max(min(base_value + i * daily_change, 1), 0), 4) for i in range(7)]

    result = {
        'days': ['Día 1', 'Día 2', 'Día 3', 'Día 4', 'Día 5', 'Día 6', 'Día 7'],
        'diabetes': simulate_prediction_series(pred_diabetes, -0.01),
        'cancer': simulate_prediction_series(pred_cancer, -0.005),
        'heart_disease': simulate_prediction_series(pred_heart, -0.008)
    }

    return jsonify(result)

@app.route('/recovery_plot', methods=['POST', 'OPTIONS'])
def recovery_plot():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()

    data = request.json
    symptoms = data.get('symptoms', {})
    user_info = data.get('userInfo', {})

    changes_diabetes = {"Glucose": -3, "BloodPressure": -1, "BMI": -0.1}
    changes_cancer = {"radius_mean": -0.5, "texture_mean": -0.3, "perimeter_mean": -1.0}
    changes_heart = {"trestbps": -2, "chol": -5, "oldpeak": -0.1}

    base_date = datetime.now()

    def simulate_series(name, base_value, change_per_day, days=10):
        # Convertir a float para evitar errores
        base_value = float(base_value)
        change_per_day = float(change_per_day)  # también por si acaso

        values = []
        base_date = datetime.now()
        for i in range(days):
            date_str = (base_date + timedelta(days=i)).strftime('%Y-%m-%d')
            value = base_value + change_per_day * i
            values.append({'x': date_str, 'y': value})
        return values


    # Diabetes series: toma valores base del input (o default) y aplica cambios diarios
    glucose_base = symptoms.get('Glucose', 120)
    bloodpressure_base = symptoms.get('BloodPressure', 80)
    bmi_base = symptoms.get('BMI', 25)

    diabetes_series = simulate_series('Glucose', glucose_base, changes_diabetes['Glucose'])
    bloodpressure_series = simulate_series('BloodPressure', bloodpressure_base, changes_diabetes['BloodPressure'])
    bmi_series = simulate_series('BMI', bmi_base, changes_diabetes['BMI'])

    # Cáncer series: valores ficticios para el ejemplo
    radius_base = symptoms.get('radius_mean', 15)
    texture_base = symptoms.get('texture_mean', 20)
    perimeter_base = symptoms.get('perimeter_mean', 100)

    radius_series = simulate_series('radius_mean', radius_base, changes_cancer['radius_mean'])
    texture_series = simulate_series('texture_mean', texture_base, changes_cancer['texture_mean'])
    perimeter_series = simulate_series('perimeter_mean', perimeter_base, changes_cancer['perimeter_mean'])

    # Corazón series: valores ficticios para el ejemplo
    trestbps_base = symptoms.get('trestbps', 130)
    chol_base = symptoms.get('chol', 200)
    oldpeak_base = symptoms.get('oldpeak', 1.0)

    trestbps_series = simulate_series('trestbps', trestbps_base, changes_heart['trestbps'])
    chol_series = simulate_series('chol', chol_base, changes_heart['chol'])
    oldpeak_series = simulate_series('oldpeak', oldpeak_base, changes_heart['oldpeak'])

    response = {
        "series": [
            {"name": "Glucose", "data": diabetes_series},
            {"name": "BloodPressure", "data": bloodpressure_series},
            {"name": "BMI", "data": bmi_series},
            {"name": "Radius Mean", "data": radius_series},
            {"name": "Texture Mean", "data": texture_series},
            {"name": "Perimeter Mean", "data": perimeter_series},
            {"name": "Trestbps", "data": trestbps_series},
            {"name": "Cholesterol", "data": chol_series},
            {"name": "Oldpeak", "data": oldpeak_series},
        ]
    }

    return jsonify(response)
@app.route('/generate-pdf', methods=['POST', 'OPTIONS'])
def generate_pdf():
    

    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
    
    data = request.json
    predictions = data.get('predictions', {})
    user_info = data.get('user_info', {})
    predicciones_semanales = generar_predicciones_semanales(predictor, predictions.get('symptoms', {}), user_info)
    for fecha, p in predicciones_semanales.items():
        print(fecha, p['risk_probability'])

    try:
        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        
        pdf.setTitle("Diagnóstico Médico")
        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(100, 750, "Reporte de Diagnóstico Médico")
        
        # Datos del usuario
        pdf.setFont("Helvetica", 12)
        y = 720
        pdf.drawString(100, y, f"Nombre: {user_info.get('name', 'N/A')}")
        y -= 20
        pdf.drawString(100, y, f"Edad: {user_info.get('age', 'N/A')}")
        y -= 20
        gender_code = user_info.get('sex', None)
        if gender_code == 1:
            gender_text = "Masculino"
        elif gender_code == 0:
            gender_text = "Femenino"
        else:
            gender_text = "N/A"

        pdf.drawString(100, y, f"Género: {gender_text}")
        y -= 20
        pdf.drawString(100, y, f"Correo electrónico: {user_info.get('email', 'N/A')}")
        
        # Resultados de predicción
        y -= 40
        pdf.setFont("Helvetica-Bold", 14)
        pdf.drawString(100, y, "Resultados del Diagnóstico:")
        y -= 20
        pdf.setFont("Helvetica", 12)
        for enfermedad, resultado in predictions.items():
            texto = f"{enfermedad.capitalize().replace('_', ' ')}: {'Positivo' if resultado == 1 else 'Negativo'}"
            pdf.drawString(100, y, texto)
            y -= 20
        grafico_buffer = generar_grafico_predicciones_semanales(predicciones_semanales)
        img = Image(grafico_buffer, width=400, height=200)
        img.drawOn(pdf, 100, y - 220)
                # Finaliza y retorna
        pdf.save()
        buffer.seek(0)

        response = send_file(
            buffer,
            as_attachment=True,
            download_name='diagnostico_medico.pdf',
            mimetype='application/pdf'
        )
        return _corsify_actual_response(response)

    except Exception as e:
        import traceback
        traceback.print_exc()
        response = jsonify({'error': str(e)})
        response.status_code = 500
        return _corsify_actual_response(response)



# Funciones auxiliares para CORS
def _build_cors_preflight_response():
    response = make_response()
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "Content-Type")
    response.headers.add("Access-Control-Allow-Methods", "POST, OPTIONS")
    return response


def _corsify_actual_response(response):
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "Content-Type")
    response.headers.add("Access-Control-Allow-Methods", "POST, OPTIONS")
    return response


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=False, host="0.0.0.0", port=port)