from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from model_loader import model_loader

app = FastAPI(title="AutovalueKenya API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictionRequest(BaseModel):
    make: str
    model: str
    manufacture_year: int
    engine_capacity_range: str
    transmission: str
    local_foreign: str

@app.get("/")
def read_root():
    return {"message": "Welcome to AutovalueKenya API"}

@app.get("/data")
def get_data():
    if not model_loader.data_info:
        return {"error": "Data not loaded"}
    
    # Add engine capacity ranges manually as they are not in the raw data in that format
    # We'll generate some standard ranges
    ranges = [
        "0-1000 CC", "1001-1500 CC", "1501-2000 CC", "2001-2500 CC", 
        "2501-3000 CC", "3001-4000 CC", "4001+ CC"
    ]
    
    return {
        **model_loader.data_info,
        "engine_capacity_ranges": ranges
    }

@app.post("/predict")
def predict_price(request: PredictionRequest):
    try:
        price = model_loader.predict(request.dict())
        return {
            "estimated_price": float(price),
            "currency": "KES",
            "details": request.dict()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
