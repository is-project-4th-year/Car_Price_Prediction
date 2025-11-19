import { Box, Chip, Divider, Stack, Typography } from "@mui/material";
import type { PricePrediction, VehicleFeatures } from "../types";

interface PredictionResultProps {
  prediction: PricePrediction | null;
  lastInput: VehicleFeatures | null;
}

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0
});

export default function PredictionResult({
  prediction,
  lastInput
}: PredictionResultProps) {
  if (!prediction) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="h6" color="text.secondary">
          Fill out the form to get an instant price estimate.
        </Typography>
      </Box>
    );
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="overline" color="text.secondary">
          Estimated Price
        </Typography>
        <Typography variant="h3" fontWeight={700}>
          {currencyFormatter.format(prediction.price)}
        </Typography>
        <Typography color="text.secondary">
          Based on current market data from Kai & Karo Cars
        </Typography>
      </Box>
      {lastInput ? (
        <>
          <Divider />
          <Stack direction="row" flexWrap="wrap" gap={1}>
            <Chip label={`${lastInput.make} ${lastInput.model}`} />
            <Chip label={`Year ${lastInput.manufacture_year}`} />
            <Chip label={lastInput.engine_capacity} />
            <Chip label={lastInput.local_foreign.trim()} />
            <Chip label={lastInput.transmission} />
          </Stack>
        </>
      ) : null}
    </Stack>
  );
}


