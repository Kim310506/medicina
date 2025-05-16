import numpy as np
import pandas as pd
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
import joblib
import os
import traceback
import matplotlib.pyplot as plt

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
        X = data.drop('target', axis=1)
        y = data['target']
        return X, y

    def _prepare_input(self, symptoms: dict, disease_type: str, user_info: dict | None = None):
        """
        Convierte los datos recibidos en la lista de *features* que espera el modelo.

        Parameters
        ----------
        symptoms    : dict  Datos enviados explícitamente por el frontend
        disease_type: str   'diabetes' | 'cancer' | 'heart'
        user_info   : dict  Datos generales del paciente (p. ej. sexo, edad)

        Returns
        -------
        list[float]  Orden exacto de características para alimentar al modelo.
        """

        # Mapeos personalizados por si los nombres no coinciden directamente
        field_aliases = {
            # cancer
            "smoothness_mean": "surfaceSmoothness",
            "fractal_dimension_mean": "borderComplexity",
            "concavity_mean": "hasConcavity",
            # user info
            "sex": "gender",  # viene como 'gender'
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
                "thalach", "exang", "oldpeak", "slope", "ca"
            ]
        }

        def _parse_sex(value):
            if value is None:
                return 0.0
            if isinstance(value, (int, float)):
                return float(value)
            v = str(value).strip().lower()
            if v in {"1", "male", "m", "masculino", "hombre"}:
                return 1.0
            if v in {"0", "female", "f", "femenino", "mujer"}:
                return 0.0
            try:
                return float(v)
            except ValueError:
                return 0.0

        input_list = []

        for f in features[disease_type]:
            val = None

            # 1) Buscar directamente en symptoms
            if f in symptoms:
                val = symptoms[f]
            # 2) Buscar usando alias si existe
            elif f in field_aliases and field_aliases[f] in symptoms:
                val = symptoms[field_aliases[f]]
            # 3) Buscar en user_info si no se encontró
            elif user_info:
                # Por defecto busca por el mismo nombre, o por alias si existe
                val = user_info.get(field_aliases.get(f, f), None)

            # 4) Normalizar
            try:
                if f == "sex":
                    val = _parse_sex(val)
                else:
                    val = float(val)
            except (TypeError, ValueError):
                val = 0.0

            input_list.append(val)

        return input_list


    def _predict(self, disease_type, symptoms, threshold):
        try:
            if not all([self.models[disease_type], self.scalers[disease_type], self.imputers[disease_type]]):
                raise ValueError(f"Componentes para {disease_type} no están inicializados")
            
            input_data = self._prepare_input(symptoms, disease_type)
            print(f"Input data for {disease_type}: {input_data}")

            # El imputer espera el mismo número de features con el que se entrenó
            # Si no coincide, no se puede usar el imputer directamente
            # Aquí chequeamos para cáncer que el número sea correcto, si no, se rellena con ceros a la derecha para evitar error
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
    
    def predict_heart_disease(self, symptoms):
        return self._predict('heart', symptoms, 50)

    def simulate_week(predictor, base_symptoms, changes_per_day, condition='diabetes'):
        days = list(range(1, 8))  # 7 días
        probabilities = []

        current_symptoms = base_symptoms.copy()

        for day in days:
            result = predictor._predict(condition, current_symptoms, 50)
            prob = result['probability'] if isinstance(result['probability'], (float, int)) else 0
            probabilities.append(prob)

            # Simular cambio diario
            for key, change in changes_per_day.items():
                if key in current_symptoms:
                    current_symptoms[key] += change  # disminuir o aumentar el síntoma

        return days, probabilities
    # Simular con y sin recomendaciones
    days, prob_with_changes = simulate_week(predictor, base_symptoms, improvements, 'diabetes')
    _, prob_without_changes = simulate_week(predictor, base_symptoms, worsening, 'diabetes')

    # Graficar
    plt.figure(figsize=(10, 5))
    plt.plot(days, prob_with_changes, label='Con recomendaciones', marker='o', color='green')
    plt.plot(days, prob_without_changes, label='Sin recomendaciones', marker='x', color='red')
    plt.title('Probabilidad de Diabetes en una Semana')
    plt.xlabel('Día')
    plt.ylabel('Probabilidad (%)')
    plt.legend()
    plt.grid(True)
    plt.tight_layout()
    plt.show()
