from __future__ import annotations

from pathlib import Path
from typing import Dict, Any

import joblib
import pandas as pd

from backend.schemas import VehicleFeatures, DropdownOptions
from backend.models.preprocessor import preprocessor


ROOT_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = ROOT_DIR / "vehicle_price_gbm.pkl"
DATA_PATH = ROOT_DIR / "KaiandKaroCars_refined.xlsx"


_model = None
_options_cache: Dict[str, Any] | None = None


def _load_model():
    global _model
    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
        _model = joblib.load(MODEL_PATH)
    return _model


def _load_dataframe() -> pd.DataFrame:
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Training data file not found at {DATA_PATH}")
    df = pd.read_excel(DATA_PATH)
    return df


FEATURE_COLUMNS = [
    "Make_encoded",
    "Model_encoded",
    "Engine_Capacity_Scaled",
    "Vehicle_Age_Scaled",
    "Origin_encoded",
    "Transmission_encoded",
]


def predict_price(features: VehicleFeatures) -> float:
    """Run a single prediction using the GBM model."""
    model = _load_model()

    encoded = preprocessor.transform(features.model_dump())
    X = pd.DataFrame([encoded], columns=FEATURE_COLUMNS)
    price = float(model.predict(X)[0])
    return price


def get_dropdown_options() -> DropdownOptions:
    """Return dropdown options derived from the training data."""
    global _options_cache

    if _options_cache is None:
        df = _load_dataframe()

        def safe_unique_str(col: str):
            if col not in df.columns:
                return []
            return sorted(
                [str(v) for v in df[col].dropna().unique() if str(v).strip() != ""]
            )

        def safe_unique_int(col: str):
            if col not in df.columns:
                return []
            values = sorted(
                {int(v) for v in df[col].dropna().unique() if str(v).strip() != ""}
            )
            return values

        _options_cache = {
            "makes": safe_unique_str("Make"),
            "models": safe_unique_str("Model"),
            "manufacture_years": safe_unique_int("Manufucture Year"),
            "engine_capacities": safe_unique_str("Engine_Capacity"),
            "local_foreign_options": safe_unique_str("Local/Foreign"),
            "transmissions": safe_unique_str("Transmission"),
        }

    return DropdownOptions(**_options_cache)


