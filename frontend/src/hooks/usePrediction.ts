import { useCallback, useMemo, useState } from "react";
import type { VehicleFeatures, PricePrediction } from "../types";
import { predictPrice } from "../api/client";

interface UsePredictionResult {
  predict: (features: VehicleFeatures) => Promise<PricePrediction | null>;
  prediction: PricePrediction | null;
  loading: boolean;
  error: string | null;
}

export function usePrediction(): UsePredictionResult {
  const [prediction, setPrediction] = useState<PricePrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const predictHandler = useCallback(async (features: VehicleFeatures) => {
    setLoading(true);
    setError(null);
    try {
      const data = await predictPrice(features);
      setPrediction(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong. Please retry.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  return useMemo(
    () => ({
      predict: predictHandler,
      prediction,
      loading,
      error
    }),
    [predictHandler, prediction, loading, error]
  );
}


