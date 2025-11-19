export interface VehicleFeatures {
  make: string;
  model: string;
  manufacture_year: number;
  engine_capacity: string;
  local_foreign: string;
  transmission: string;
}

export interface PricePrediction {
  price: number;
  currency: string;
}

export interface DropdownOptions {
  makes: string[];
  models: string[];
  manufacture_years: number[];
  engine_capacities: string[];
  local_foreign_options: string[];
  transmissions: string[];
}


