import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Grid2 as Grid,
  Paper,
  Stack,
  Typography
} from "@mui/material";
import VehicleForm from "../components/VehicleForm";
import PredictionResult from "../components/PredictionResult";
import { fetchDropdownOptions } from "../api/client";
import { usePrediction } from "../hooks/usePrediction";
import type { DropdownOptions, VehicleFeatures } from "../types";

interface HistoryEntry {
  id: string;
  timestamp: number;
  input: VehicleFeatures;
  price: number;
}

export default function PriceEstimatorPage() {
  const [options, setOptions] = useState<DropdownOptions | null>(null);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [lastInput, setLastInput] = useState<VehicleFeatures | null>(null);

  const { predict, prediction, loading, error } = usePrediction();

  useEffect(() => {
    async function loadOptions() {
      try {
        const data = await fetchDropdownOptions();
        setOptions(data);
      } catch (err) {
        setOptionsError(
          err instanceof Error ? err.message : "Unable to load dropdown options."
        );
      } finally {
        setOptionsLoading(false);
      }
    }
    loadOptions();
  }, []);

  const handleSubmit = async (values: VehicleFeatures) => {
    setLastInput(values);
    try {
      const result = await predict(values);
      if (result) {
        setHistory((prev) => [
          {
            id: `${Date.now()}`,
            timestamp: Date.now(),
            input: values,
            price: result.price
          },
          ...prev
        ].slice(0, 5));
      }
    } catch {
      // error state already handled in hook
    }
  };

  const formattedHistory = useMemo(
    () =>
      history.map((entry) => ({
        ...entry,
        formattedPrice: new Intl.NumberFormat("en-KE", {
          style: "currency",
          currency: "KES",
          maximumFractionDigits: 0
        }).format(entry.price)
      })),
    [history]
  );

  return (
    <Box py={6} sx={{ backgroundColor: "grey.50", minHeight: "100vh" }}>
      <Container maxWidth="lg">
        <Stack spacing={1} mb={4}>
          <Typography variant="h3" fontWeight={700}>
            Vehicle Price Estimator
          </Typography>
          <Typography color="text.secondary">
            Select the characteristics of a used car to instantly estimate its market
            price powered by the Kai & Karo gradient boosting model.
          </Typography>
        </Stack>

        {optionsError ? <Alert severity="error">{optionsError}</Alert> : null}
        {error ? <Alert severity="warning">{error}</Alert> : null}

        <Grid container spacing={3} mt={1}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Paper elevation={1} sx={{ p: 3 }}>
              {optionsLoading ? (
                <Stack py={4} alignItems="center" spacing={2}>
                  <CircularProgress />
                  <Typography color="text.secondary">
                    Loading dropdown options...
                  </Typography>
                </Stack>
              ) : (
                <VehicleForm
                  options={options}
                  loading={loading}
                  onSubmit={handleSubmit}
                />
              )}
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
              <PredictionResult prediction={prediction} lastInput={lastInput} />
            </Paper>
            {formattedHistory.length ? (
              <Paper elevation={0} sx={{ p: 2, backgroundColor: "grey.100" }}>
                <Typography variant="subtitle1" gutterBottom>
                  Recent Estimates
                </Typography>
                <Stack spacing={1.5}>
                  {formattedHistory.map((entry) => (
                    <Stack
                      key={entry.id}
                      direction="row"
                      justifyContent="space-between"
                    >
                      <Typography variant="body2" fontWeight={600}>
                        {entry.input.make} {entry.input.model}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {entry.formattedPrice}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Paper>
            ) : null}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}


