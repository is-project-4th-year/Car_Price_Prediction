import pandas as pd
import joblib
import json
import sys

data_info = {}

try:
    print("Loading Excel file...")
    df = pd.read_excel("KaiandKaroCars_Final_Fixed.xlsx")
    # Normalize column names
    df.columns = [c.lower().strip() for c in df.columns]
    print("Columns:", df.columns.tolist())
    
    # Extract unique values for dropdowns
    makes = sorted(df['make'].dropna().unique().tolist())
    models_by_make = {}
    for make in makes:
        models = sorted(df[df['make'] == make]['model'].dropna().unique().tolist())
        models_by_make[make] = models
        
    transmissions = sorted(df['transmission'].dropna().unique().tolist())
    local_foreign = sorted(df['local/foreign'].dropna().unique().tolist())
    
    # Handle engine capacity for ranges
    # Assuming engine_capacity is numeric. If string, might need cleaning.
    # Let's check the type
    print("Engine Capacity Type:", df['engine_capacity'].dtype)
    
    data_info = {
        "makes": makes,
        "models_by_make": models_by_make,
        "transmissions": transmissions,
        "local_foreign": local_foreign
    }
    
    # Save to json for later use
    with open("car_data.json", "w") as f:
        json.dump(data_info, f, indent=2)
    print("Data saved to car_data.json")

except Exception as e:
    print(f"Error reading Excel: {e}")

try:
    print("\nLoading Model...")
    model = joblib.load("car_price_xgb_model.joblib")
    print("Model loaded successfully!")
    print("Model type:", type(model))
    
    # Try to inspect expected features
    if hasattr(model, 'feature_names_in_'):
        print("Feature names:", model.feature_names_in_)
    elif hasattr(model, 'steps'): # If pipeline
        print("Pipeline steps:", model.steps)
        # Check the first step if it's a preprocessor
        preprocessor = model.steps[0][1]
        if hasattr(preprocessor, 'transformers_'):
            print("Transformers:", preprocessor.transformers_)
    
except Exception as e:
    print(f"Error reading Model: {e}")
