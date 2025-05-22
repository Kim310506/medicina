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
import json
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

@app.route('/disease_prediction_plot',  methods=['GET', 'POST'])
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

    try:
        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        
        # Configuración inicial
        width, height = letter
        margin = 50
        content_width = width - 2 * margin
        
        # --- Encabezado simplificado ---
        pdf.setFillColorRGB(0, 0.4, 0.6)  # Azul profesional
        pdf.setFont("Helvetica-Bold", 24)
        pdf.drawString(margin, height - margin - 50, "HealthPredict Pro")
        
        # Línea decorativa
        pdf.setStrokeColorRGB(0.8, 0.8, 0.8)
        pdf.line(margin, height - margin - 70, width - margin, height - margin - 70)
        
        # Título del reporte
        pdf.setFillColorRGB(0.2, 0.2, 0.2)
        pdf.setFont("Helvetica-Bold", 18)
        pdf.drawCentredString(width/2, height - margin - 100, "Reporte de Diagnóstico Médico")
        
        # --- Información del Paciente ---
        pdf.setFillColorRGB(0.3, 0.3, 0.3)
        pdf.setFont("Helvetica-Bold", 14)
        pdf.drawString(margin, height - margin - 130, "INFORMACIÓN DEL PACIENTE")
        
        # Cuadro de información ajustado
        box_height = 120
        pdf.setStrokeColorRGB(0.8, 0.8, 0.8)
        pdf.setFillColorRGB(0.95, 0.95, 0.95)
        pdf.rect(margin, height - margin - 250, content_width, box_height, fill=1, stroke=1)
        
        pdf.setFillColorRGB(0, 0, 0)
        pdf.setFont("Helvetica", 12)
        y_info = height - margin - 150
        
        # Ajustar texto largo para nombre
        nombre = user_info.get('name', 'N/A')
        if len(nombre) > 30:
            nombre = nombre[:27] + "..."
        pdf.drawString(margin + 20, y_info, f"Nombre: {nombre}")
        y_info -= 25
        
        gender_code = user_info.get('sex', None)
        gender_text = "Masculino" if gender_code == 1 else "Femenino" if gender_code == 0 else "No especificado"
        pdf.drawString(margin + 20, y_info, f"Género: {gender_text}")
        y_info -= 25
        
        # Ajustar texto largo para email
        email = user_info.get('email', 'N/A')
        if len(email) > 30:
            email = email[:27] + "..."
        pdf.drawString(margin + 20, y_info, f"Correo: {email}")
        y_info -= 25
        
        age = user_info.get('age', 'N/A')
        pdf.drawString(margin + 20, y_info, f"Edad: {age if age != 'N/A' else 'N/A'}")
        
        # --- Resultados del Diagnóstico ---
        pdf.setFillColorRGB(0.3, 0.3, 0.3)
        pdf.setFont("Helvetica-Bold", 14)
        pdf.drawString(margin, height - margin - 250, "RESULTADOS DEL DIAGNÓSTICO")
        
        enfermedades = {
            'diabetes': 'Diabetes',
            'cancer': 'Cáncer de Mama',
            'heart_disease': 'Cardiopatía'
        }
        
        y_results = height - margin - 280
        
        for clave, nombre in enfermedades.items():
            datos = predictions.get(clave, {})
            resultado = datos.get('result', 'N/A')
            probabilidad = datos.get('probability', 0)
            
            # Ajustar texto de resultado si es muy largo
            resultado_display = str(resultado)
            if len(resultado_display) > 15:
                resultado_display = resultado_display[:12] + "..."
            
            # Color según el resultado
            if resultado == 'Positivo' or resultado == 'Riesgo Alto':
                pdf.setFillColorRGB(0.8, 0.2, 0.2)  # Rojo para positivo/alto riesgo
            else:
                pdf.setFillColorRGB(0.2, 0.6, 0.2)  # Verde para negativo
            
            # Cuadro de resultado ajustado
            box_height = 30
            pdf.setStrokeColorRGB(0.7, 0.7, 0.7)
            pdf.rect(margin, y_results - 5, content_width, box_height, fill=0, stroke=1)
            
            # Nombre de enfermedad (ajustado si es muy largo)
            nombre_display = nombre
            if len(nombre) > 15:
                nombre_display = nombre[:12] + "..."
            
            pdf.setFont("Helvetica-Bold", 12)
            pdf.drawString(margin + 15, y_results + 10, nombre_display)
            
            # Resultado con texto ajustado
            pdf.setFont("Helvetica", 12)
            pdf.drawString(margin + 150, y_results + 10, f"Resultado: {resultado_display}")
            
            # Barra de probabilidad ajustada
            bar_width = 80
            pdf.setFillColorRGB(0.9, 0.9, 0.9)
            pdf.rect(margin + 300, y_results + 5, bar_width, 10, fill=1, stroke=1)
            
            if probabilidad > 0:
                if resultado == 'Positivo' or resultado == 'Riesgo Alto':
                    pdf.setFillColorRGB(0.8, 0.2, 0.2)
                else:
                    pdf.setFillColorRGB(0.2, 0.6, 0.2)
                prob_width = (probabilidad / 100) * bar_width
                pdf.rect(margin + 300, y_results + 5, prob_width, 10, fill=1, stroke=0)
            
            # Porcentaje
            pdf.setFillColorRGB(0, 0, 0)
            pdf.drawString(margin + 390, y_results + 10, f"{probabilidad:.1f}%")
            
            y_results -= 40
            
            # Verificar si queda espacio en la página
            if y_results < margin + 50:
                pdf.showPage()
                y_results = height - margin - 50
                pdf.setFont("Helvetica", 12)
        
        # --- Pie de página mejorado ---
        pdf.setFillColorRGB(0.5, 0.5, 0.5)
        pdf.setFont("Helvetica", 8)

        # Primera línea del pie (centrada)
        pdf.drawCentredString(width/2, 40, "HealthPredict Pro - Sistema de Diagnóstico Predictivo")

        # Segunda línea del pie (ajustada a la izquierda con margen)
        footer_line2 = "Este reporte es generado automáticamente y no sustituye la evaluación de un profesional médico."
        pdf.drawString(margin, 30, footer_line2)  # Alineado a la izquierda

        # Fecha de generación (ajustada a la derecha)
        fecha = datetime.now().strftime("%d/%m/%Y %H:%M")
        fecha_text = f"Generado el: {fecha}"
        # Calculamos el ancho del texto para alinear correctamente
        fecha_width = pdf.stringWidth(fecha_text, "Helvetica", 8)
        pdf.drawString(width - margin - fecha_width, 30, fecha_text)  # Alineado a la derecha
        pdf.save()
        buffer.seek(0)

        response = send_file(
            buffer,
            as_attachment=True,
            download_name=f"diagnostico_{user_info.get('name', 'paciente').replace(' ', '_')}.pdf",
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