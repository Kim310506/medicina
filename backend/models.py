import numpy as np
import pandas as pd
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
import joblib
import os
import traceback
import matplotlib.pyplot as plt
from io import BytesIO

class DiseasePredictor:
    
    def __init__(self):
        self.scalers = {'diabetes': None, 'cancer': None, 'heart': None}
        self.imputers = {'diabetes': None, 'cancer': None, 'heart': None}
        self.models = {'diabetes': None, 'cancer': None, 'heart': None}
        self._initialize_models()

    def _initialize_models(self):
        for disease in ['diabetes', 'cancer', 'heart']:
            model_path = f"{disease}_model.pkl"
            scaler_path = f"{disease}_scaler.pkl"
            imputer_path = f"{disease}_imputer.pkl"
            if all(os.path.exists(p) for p in [model_path, scaler_path, imputer_path]):
                try:
                    self.models[disease] = joblib.load(model_path)
                    self.scalers[disease] = joblib.load(scaler_path)
                    self.imputers[disease] = joblib.load(imputer_path)
                    print(f"Modelo {disease} cargado exitosamente")
                    continue
                except Exception as e:
                    print(f"Error cargando {disease}: {str(e)}")
            print(f"Entrenando nuevo modelo para {disease}...")
            self._train_model(disease)

    def _train_model(self, disease):
        X, y = getattr(self, f'_load_{disease}_data')()
        params = {
            'diabetes': {'hidden_layer_sizes': (10, 10), 'max_iter': 1000},
            'cancer': {'hidden_layer_sizes': (15, 15), 'max_iter': 1000},
            'heart': {'hidden_layer_sizes': (12, 12), 'max_iter': 1000}
        }
        self.imputers[disease] = SimpleImputer(strategy='mean')
        X_imputed = self.imputers[disease].fit_transform(X)
        self.scalers[disease] = StandardScaler()
        X_scaled = self.scalers[disease].fit_transform(X_imputed)
        self.models[disease] = MLPClassifier(**params[disease])
        self.models[disease].fit(X_scaled, y)
        joblib.dump(self.models[disease], f"{disease}_model.pkl")
        joblib.dump(self.scalers[disease], f"{disease}_scaler.pkl")
        joblib.dump(self.imputers[disease], f"{disease}_imputer.pkl")
        print(f"Modelo {disease} entrenado y guardado")

    def _load_diabetes_data(self):
        data = pd.read_csv("diabetes.csv")
        X = data.drop('Outcome', axis=1)
        y = data['Outcome']
        return X, y
    
    def _load_cancer_data(self):
        data = pd.read_csv("data.csv")
        data = data.drop(['id', 'Unnamed: 32'], axis=1, errors='ignore')
        data['diagnosis'] = data['diagnosis'].map({'B': 0, 'M': 1})
        X = data.drop('diagnosis', axis=1)
        y = data['diagnosis']
        return X, y
    
    def _load_heart_data(self):
        data = pd.read_csv("heart.csv")
        X = data.drop('outcome', axis=1)  # corregido 'outocome' -> 'outcome'
        y = data['outcome']
        print(data['outcome'].value_counts())
        return X, y

    def _prepare_input(self, symptoms: dict, disease_type: str, user_info: dict | None = None):
        # Mapeos personalizados por si los nombres no coinciden directamente
        field_aliases = {
            "smoothness_mean": "surfaceSmoothness",
            "fractal_dimension_mean": "borderComplexity",
            "concavity_mean": "hasConcavity",
            "sex": "sex",  # viene como 'gender'
            "age": "age"
        }

        features = {
            "diabetes": [
                "Pregnancies", "Glucose", "BloodPressure", "SkinThickness",
                "Insulin", "BMI", "DiabetesPedigreeFunction", "age"
            ],
            "cancer": [
                "radius_mean", "texture_mean", "perimeter_mean", "area_mean",
                "smoothness_mean", "compactness_mean", "concavity_mean",
                "concave_points_mean", "symmetry_mean", "fractal_dimension_mean"
            ],
            "heart": [
                "age", "sex", "cp", "trestbps", "chol", "fbs", "restecg",
                "thalach", "exang", "oldpeak", "slope", "ca","thal"
            ]
        }
        
        input_list = []

        for f in features[disease_type]:
            val = None

            if f in symptoms:
                val = symptoms[f]
            elif f in field_aliases and field_aliases[f] in symptoms:
                val = symptoms[field_aliases[f]]
            elif user_info:
                val = user_info.get(field_aliases.get(f, f), None)

            try:
                if f == "sex":
                    val = int(float(val))
                elif f == "age":
                    val = int(float(val))
                else:
                    val = val
            except (TypeError, ValueError):
                val = 0

            input_list.append(val)

        return input_list


    def _predict(self, disease_type, symptoms, threshold, user_info=None):
        try:
            if not all([self.models[disease_type], self.scalers[disease_type], self.imputers[disease_type]]):
                raise ValueError(f"Componentes para {disease_type} no están inicializados")
            
            input_data = self._prepare_input(symptoms, disease_type, user_info)
            
            n_expected = self.imputers[disease_type].statistics_.shape[0]
            if len(input_data) < n_expected:
                input_data += [0] * (n_expected - len(input_data))
            elif len(input_data) > n_expected:
                input_data = input_data[:n_expected]

            input_data_imputed = self.imputers[disease_type].transform([input_data])
            input_data_scaled = self.scalers[disease_type].transform(input_data_imputed)
            
            proba = self.models[disease_type].predict_proba(input_data_scaled)[0][1] * 100
            proba = round(proba, 2)

            if disease_type == 'diabetes':
                result = 'Positivo' if proba > threshold else 'Negativo'
            elif disease_type == 'cancer':
                result = 'Riesgo Alto' if proba > threshold else 'Riesgo Bajo'
            elif disease_type == 'heart':
                result = 'Riesgo Alto' if proba > threshold else 'Riesgo Bajo'    
            else:
                result = 'Posible Enfermedad' if proba > threshold else 'Bajo Riesgo'
            
            return {'result': result, 'probability': proba}
        
        except Exception as e:
            print(f"Error en predicción {disease_type}: {str(e)}")
            traceback.print_exc()
            return {'result': 'No disponible', 'probability': 'No disponible', 'error': str(e)}

    def predict_diabetes(self, symptoms):
        return self._predict('diabetes', symptoms, 50)
    
    def predict_cancer(self, symptoms):
        return self._predict('cancer', symptoms, 60)
    
    def predict_heart_disease(self, symptoms, user_info):
        return self._predict('heart', symptoms, 50, user_info=user_info)
    
    @staticmethod
    def simulate_week(predictor, base_symptoms, changes_per_day, condition='diabetes', user_info=None):
        days = list(range(1, 8))  # 7 días
        probabilities = []

        current_symptoms = base_symptoms.copy()

        for day in days:
            result = predictor._predict(condition, current_symptoms, 50, user_info=user_info)
            prob = result['probability'] if isinstance(result['probability'], (float, int)) else 0
            probabilities.append(prob)

            # Simular cambio diario (los valores pueden ser positivos o negativos según recuperación)
            for key, change in changes_per_day.items():
                if key in current_symptoms:
                    current_symptoms[key] = int(current_symptoms[key])
                    current_symptoms[key] += change


        return days, probabilities

    def generate_recovery_plot(self, base_symptoms_diabetes, changes_diabetes,
                             base_symptoms_cancer, changes_cancer,
                             base_symptoms_heart, changes_heart,
                             user_info_heart=None):
        # Simular semana para cada enfermedad
        days_diabetes, probs_diabetes = self.simulate_week(self, base_symptoms_diabetes, changes_diabetes, 'diabetes')
        days_cancer, probs_cancer = self.simulate_week(self, base_symptoms_cancer, changes_cancer, 'cancer')
        days_heart, probs_heart = self.simulate_week(self, base_symptoms_heart, changes_heart, 'heart', user_info=user_info_heart)

        # Graficar
        plt.figure(figsize=(10,6))
        plt.plot(days_diabetes, probs_diabetes, marker='o', label='Diabetes')
        plt.plot(days_cancer, probs_cancer, marker='o', label='Cáncer')
        plt.plot(days_heart, probs_heart, marker='o', label='Enfermedad Cardíaca')

        plt.title('Evolución Semanal de Probabilidades de Enfermedades')
        plt.xlabel('Día')
        plt.ylabel('Probabilidad (%)')
        plt.xticks(days_diabetes)
        plt.ylim(0, 100)
        plt.legend()
        plt.grid(True)
        plt.tight_layout()

        # Guardar imagen en buffer
        buf = BytesIO()
        plt.savefig(buf, format='png')
        plt.close()
        buf.seek(0)
        return buf
