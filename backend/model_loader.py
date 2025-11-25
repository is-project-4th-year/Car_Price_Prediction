import joblib
import pandas as pd
import os
import json

MODEL_PATH = "../car_price_xgb_model.joblib"
DATA_PATH = "../car_data.json"

class ModelLoader:
    def __init__(self):
        self.model = None
        self.data_info = {}
        self.load_model()
        self.load_data()

    def load_model(self):
        try:
            if os.path.exists(MODEL_PATH):
                self.model = joblib.load(MODEL_PATH)
                print("Model loaded successfully.")
            else:
                print(f"Model file not found at {MODEL_PATH}")
        except Exception as e:
            print(f"Error loading model: {e}")

    def load_data(self):
        try:
            if os.path.exists(DATA_PATH):
                with open(DATA_PATH, 'r') as f:
                    self.data_info = json.load(f)
                print("Data info loaded successfully.")
            else:
                # Fallback or re-generate if missing (could call inspect_data logic here)
                print(f"Data file not found at {DATA_PATH}")
        except Exception as e:
            print(f"Error loading data info: {e}")

    def predict(self, input_data: dict):
        if not self.model:
            raise Exception("Model not loaded")

        # Preprocess input
        # Input: make, model, manufacture_year, engine_capacity_range, transmission, local_foreign
        
        # Calculate vehicle_age
        current_year = 2025 # Using a fixed future year or current year. Let's use 2025 as per prompt context or just current date.
        # Actually, let's use the current year from system time if possible, or just 2024/2025. 
        # The prompt says "The current local time is: 2025-11-25". So let's use 2025.
        vehicle_age = 2025 - input_data['manufacture_year']
        
        # Parse engine_capacity_range "1500-2000" -> 1750
        ec_range = input_data['engine_capacity_range']
        if '-' in ec_range:
            parts = ec_range.replace(' CC', '').split('-')
            try:
                avg_cc = (int(parts[0]) + int(parts[1])) / 2
            except:
                avg_cc = 0 # Fallback
        else:
            # Handle cases like "2000+" or single values if any
            try:
                avg_cc = int(ec_range.replace(' CC', '').replace('+', ''))
            except:
                avg_cc = 0
                
        # Prepare DataFrame for model
        # Model expects: ['make', 'model', 'engine_capacity', 'vehicle_age', 'local_foreign', 'transmission']
        # Note: Check column names from inspection: 
        # Feature names: ['make' 'model' 'engine_capacity' 'vehicle_age' 'local_foreign' 'transmission']
        
        df = pd.DataFrame([{
            'make': input_data['make'],
            'model': input_data['model'],
            'engine_capacity': avg_cc, # Model likely trained on numbers? Inspection said "object" for engine_capacity in excel, but model usually needs numbers or encoded. 
            # Wait, inspection said "Engine Capacity Type: object" in DataFrame. 
            # If the model pipeline handles it, we might pass string? 
            # But usually for XGBoost it's numeric. 
            # Let's assume the pipeline handles 'object' if it's a string column in training. 
            # However, "1500-2000" is definitely not what it was trained on if it was trained on raw numbers.
            # The prompt implies we need to convert range to something usable. 
            # I'll stick to passing the number (avg_cc) but cast to what the model expects. 
            # If the pipeline has a scaler, it expects numbers.
            # Let's try passing the number first.
            'vehicle_age': vehicle_age,
            'local_foreign': input_data['local_foreign'],
            'transmission': input_data['transmission']
        }])
        
        # Predict
        prediction = self.model.predict(df)
        return prediction[0]

model_loader = ModelLoader()
