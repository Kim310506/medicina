import numpy as np
import pandas as pd
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
import joblib
import os

class DiseasePredictor:
    def __init__(self):
        # Inicializar estructuras
        self.scalers = {'diabetes': None, 'cancer': None, 'heart': None}
        self.imputers = {'diabetes': None, 'cancer': None, 'heart': None}
        self.models = {'diabetes': None, 'cancer': None, 'heart': None}
        
        # Cargar o entrenar todo
        self._initialize_models()

    def _initialize_models(self):
        for disease in ['diabetes', 'cancer', 'heart']:
            model_path = f"{disease}_model.pkl"
            scaler_path = f"{disease}_scaler.pkl"
            imputer_path = f"{disease}_imputer.pkl"
            
            # Intentar cargar componentes existentes
            if all(os.path.exists(p) for p in [model_path, scaler_path, imputer_path]):
                try:
                    self.models[disease] = joblib.load(model_path)
                    self.scalers[disease] = joblib.load(scaler_path)
                    self.imputers[disease] = joblib.load(imputer_path)
                    print(f"Modelo {disease} cargado exitosamente")
                    continue
                except Exception as e:
                    print(f"Error cargando {disease}: {str(e)}")
            
            # Si no existe, entrenar nuevo
            print(f"Entrenando nuevo modelo para {disease}...")
            self._train_model(disease)

    def _train_model(self, disease):
        # Cargar datos
        X, y = getattr(self, f'_load_{disease}_data')()
        
        # Configuración de modelos
        params = {
            'diabetes': {'hidden_layer_sizes': (10, 10), 'max_iter': 1000},
            'cancer': {'hidden_layer_sizes': (15, 15), 'max_iter': 1000},
            'heart': {'hidden_layer_sizes': (12, 12), 'max_iter': 1000}
        }
        
        # Inicializar y ajustar imputer
        self.imputers[disease] = SimpleImputer(strategy='mean')
        X_imputed = self.imputers[disease].fit_transform(X)
        
        # Inicializar y ajustar scaler
        self.scalers[disease] = StandardScaler()
        X_scaled = self.scalers[disease].fit_transform(X_imputed)
        
        # Entrenar modelo
        self.models[disease] = MLPClassifier(**params[disease])
        self.models[disease].fit(X_scaled, y)
        
        # Guardar todos los componentes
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
        # Eliminar columnas no necesarias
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
    
    def predict_diabetes(self, symptoms):
        return self._predict('diabetes', symptoms, 50)
    
    def predict_cancer(self, symptoms):
        return self._predict('cancer', symptoms, 60)
    
    def predict_heart_disease(self, symptoms):
        return self._predict('heart', symptoms, 50)


        def _prepare_input(self, symptoms, disease_type):
            features = {
                'diabetes': [
                    'Pregnancies', 'Glucose', 'BloodPressure', 'SkinThickness',
                    'Insulin', 'BMI', 'DiabetesPedigreeFunction', 'Age'
                ],
                'cancer': [
                    'radius_mean', 'texture_mean', 'perimeter_mean', 'area_mean',
                    'smoothness_mean', 'compactness_mean', 'concavity_mean',
                    'concave points_mean', 'symmetry_mean', 'fractal_dimension_mean'
                ],
                'heart': [
                    'age', 'sex', 'cp', 'trestbps', 'chol', 'fbs', 'restecg',
                    'thalach', 'exang', 'oldpeak', 'slope', 'ca', 'thal'
                ]
            }
            
            return [float(symptoms.get(f, 0)) for f in features[disease_type]]

    
    def _predict(self, disease_type, symptoms, threshold):
        try:
            # Verificar que todo esté inicializado
            if not all([self.models[disease_type], self.scalers[disease_type], self.imputers[disease_type]]):
                raise ValueError(f"Componentes para {disease_type} no están inicializados")
            
            input_data = self._prepare_input(symptoms, disease_type)
            
            # Imputar y escalar
            input_data_imputed = self.imputers[disease_type].transform([input_data])
            input_data_scaled = self.scalers[disease_type].transform(input_data_imputed)
            
            # Predecir
            proba = self.models[disease_type].predict_proba(input_data_scaled)[0][1] * 100
            proba = round(proba, 2)
            
            # Determinar resultado
            if disease_type == 'diabetes':
                result = 'Positivo' if proba > threshold else 'Negativo'
            elif disease_type == 'cancer':
                result = 'Riesgo Alto' if proba > threshold else 'Riesgo Bajo'
            else:
                result = 'Posible Enfermedad' if proba > threshold else 'Bajo Riesgo'
            
            return {'result': result, 'probability': proba}
        except Exception as e:
            print(f"Error en predicción {disease_type}: {str(e)}")
            return {'error': str(e)}


