from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Dict, Optional
import pandas as pd
from sklearn.preprocessing import LabelEncoder, StandardScaler


ROOT_DIR = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT_DIR / "KaiandKaroCars_refined.xlsx"
CURRENT_YEAR = datetime.now().year


def _clean_text(value: Optional[str]) -> str:
    if value is None:
        return ""
    return str(value).strip()


def _parse_engine_capacity(value: str, *, allow_null: bool = False) -> float:
    if value is None:
        if allow_null:
            return float("nan")
        raise ValueError("Engine capacity is required.")
    digits = "".join(ch for ch in str(value) if ch.isdigit() or ch == ".")
    if not digits:
        if allow_null:
            return float("nan")
        raise ValueError(f"Unable to parse engine capacity from '{value}'")
    return float(digits)


@dataclass
class Encoders:
    make: LabelEncoder
    model: LabelEncoder
    origin: LabelEncoder
    transmission: LabelEncoder


@dataclass
class Scalers:
    engine_capacity: StandardScaler
    vehicle_age: StandardScaler


class Preprocessor:
    def __init__(self):
        self.encoders: Encoders | None = None
        self.scalers: Scalers | None = None

    def _load_dataframe(self) -> pd.DataFrame:
        if not DATA_PATH.exists():
            raise FileNotFoundError(f"Training data file not found at {DATA_PATH}")
        df = pd.read_excel(DATA_PATH)
        df = df.dropna(
            subset=[
                "Make",
                "Model",
                "Manufucture Year",
                "Engine_Capacity",
                "Local/Foreign",
                "Transmission",
            ]
        ).copy()
        df["Make"] = df["Make"].apply(_clean_text)
        df["Model"] = df["Model"].apply(_clean_text)
        df["Local/Foreign"] = df["Local/Foreign"].apply(_clean_text)
        df["Transmission"] = df["Transmission"].apply(_clean_text)
        df["Engine_Capacity_Num"] = df["Engine_Capacity"].apply(
            lambda val: _parse_engine_capacity(val, allow_null=True)
        )
        df = df.dropna(subset=["Engine_Capacity_Num"])
        df["Vehicle_Age"] = CURRENT_YEAR - df["Manufucture Year"].astype(int)
        return df

    def fit(self) -> None:
        df = self._load_dataframe()

        make_encoder = LabelEncoder().fit(df["Make"])
        model_encoder = LabelEncoder().fit(df["Model"])
        origin_encoder = LabelEncoder().fit(df["Local/Foreign"])
        transmission_encoder = LabelEncoder().fit(df["Transmission"])

        engine_scaler = StandardScaler().fit(df[["Engine_Capacity_Num"]])
        age_scaler = StandardScaler().fit(df[["Vehicle_Age"]])

        self.encoders = Encoders(
            make=make_encoder,
            model=model_encoder,
            origin=origin_encoder,
            transmission=transmission_encoder,
        )

        self.scalers = Scalers(
            engine_capacity=engine_scaler,
            vehicle_age=age_scaler,
        )

    def ensure_ready(self) -> None:
        if self.encoders is None or self.scalers is None:
            self.fit()

    def _encode_value(self, encoder: LabelEncoder, value: str, field: str) -> int:
        clean_value = _clean_text(value)
        if clean_value not in encoder.classes_:
            raise ValueError(
                f"Value '{value}' for '{field}' is not recognized. "
                "Please select a value from the dropdown options."
            )
        return int(encoder.transform([clean_value])[0])

    def transform(self, payload: Dict[str, str | int]) -> Dict[str, float]:
        self.ensure_ready()
        assert self.encoders and self.scalers

        engine_capacity = _parse_engine_capacity(payload["engine_capacity"])
        vehicle_age = CURRENT_YEAR - int(payload["manufacture_year"])

        engine_scaled = float(
            self.scalers.engine_capacity.transform([[engine_capacity]])[0][0]
        )
        age_scaled = float(self.scalers.vehicle_age.transform([[vehicle_age]])[0][0])

        return {
            "Make_encoded": float(
                self._encode_value(self.encoders.make, payload["make"], "make")
            ),
            "Model_encoded": float(
                self._encode_value(self.encoders.model, payload["model"], "model")
            ),
            "Engine_Capacity_Scaled": engine_scaled,
            "Vehicle_Age_Scaled": age_scaled,
            "Origin_encoded": float(
                self._encode_value(
                    self.encoders.origin, payload["local_foreign"], "origin"
                )
            ),
            "Transmission_encoded": float(
                self._encode_value(
                    self.encoders.transmission, payload["transmission"], "transmission"
                )
            ),
        }


preprocessor = Preprocessor()


