from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.schemas import VehicleFeatures, PricePrediction, DropdownOptions
from backend.models import predict_price, get_dropdown_options


app = FastAPI(
    title="Vehicle Price Predictor API",
    version="1.0.0",
    description="Predict used vehicle prices based on key attributes.",
)


origins = [
    "http://localhost:5173",  # Vite default
    "http://localhost:3000",  # CRA default
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/options", response_model=DropdownOptions)
async def options():
    """Return dropdown options for the frontend form."""
    try:
        return get_dropdown_options()
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/predict", response_model=PricePrediction)
async def predict(features: VehicleFeatures):
    """Predict the price for a given vehicle configuration."""
    try:
        price = predict_price(features)
    except FileNotFoundError as missing:
        raise HTTPException(status_code=500, detail=str(missing))
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(status_code=500, detail=str(exc))

    return PricePrediction(price=price)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)


