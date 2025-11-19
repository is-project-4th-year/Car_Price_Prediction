import axios from "axios";
import type { DropdownOptions, PricePrediction, VehicleFeatures } from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000"
});

export async function fetchDropdownOptions(): Promise<DropdownOptions> {
  const { data } = await api.get<DropdownOptions>("/options");
  return data;
}

export async function predictPrice(
  payload: VehicleFeatures
): Promise<PricePrediction> {
  const { data } = await api.post<PricePrediction>("/predict", payload);
  return data;
}


