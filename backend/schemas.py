from pydantic import BaseModel, Field, conint
from typing import List


class VehicleFeatures(BaseModel):
    """Features required to predict the vehicle price."""

    make: str = Field(..., description="Vehicle make, e.g. Toyota")
    model: str = Field(..., description="Vehicle model, e.g. Fielder")
    manufacture_year: conint(ge=1980, le=2035) = Field(
        ..., description="Year the vehicle was manufactured"
    )
    engine_capacity: str = Field(
        ..., description="Engine capacity as recorded, e.g. '1500 CC'"
    )
    local_foreign: str = Field(
        ..., description="Whether the car is locally used or foreign used"
    )
    transmission: str = Field(..., description="Transmission type, e.g. Automatic")


class PricePrediction(BaseModel):
    """Prediction response with estimated price."""

    price: float = Field(..., description="Estimated market price for the vehicle")
    currency: str = Field("KES", description="Currency of the estimated price")


class DropdownOptions(BaseModel):
    """Options for populating frontend dropdowns."""

    makes: List[str]
    models: List[str]
    manufacture_years: List[int]
    engine_capacities: List[str]
    local_foreign_options: List[str]
    transmissions: List[str]


