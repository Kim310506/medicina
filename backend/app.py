from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from models import DiseasePredictor
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from io import BytesIO

app = Flask(__name__)

# Configuración COMPLETA de CORS
CORS(app, resources={
    r"/predict": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173"],
        "methods": ["POST"],
        "allow_headers": ["Content-Type"]
    },
    r"/generate-pdf": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173"],
        "methods": ["POST"],
        "allow_headers": ["Content-Type"]
    }
})

# Inicializar modelos
predictor = DiseasePredictor()

@app.route('/predict', methods=['POST', 'OPTIONS'])
def predict():
    if request.method == 'OPTIONS':
        return _build_cors_preflight_response()
    
    data = request.json
    print("Datos recibidos del frontend:", data)  # <-- Aquí imprimes los datos para verlos en consola
    symptoms = data.get('symptoms', {})
    
    try:
        predictions = {
            'diabetes': predictor.predict_diabetes(symptoms),
            'cancer': predictor.predict_cancer(symptoms),
            'heart_disease': predictor.predict_heart_disease(symptoms)
        }
        return _corsify_actual_response(jsonify(predictions))
    except Exception as e:
        return _corsify_actual_response(jsonify({'error': str(e)}), 500)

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
        pdf.drawString(100, y, f"Género: {user_info.get('gender', 'N/A')}")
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
        return _corsify_actual_response(jsonify({'error': str(e)}), 500)

# Funciones auxiliares para CORS
def _build_cors_preflight_response():
    response = jsonify({'message': 'CORS preflight'})
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "*")
    response.headers.add("Access-Control-Allow-Methods", "*")
    return response

def _corsify_actual_response(response):
    response.headers.add("Access-Control-Allow-Origin", "*")
    return response

if __name__ == '__main__':
    app.run(debug=True, port=5000)