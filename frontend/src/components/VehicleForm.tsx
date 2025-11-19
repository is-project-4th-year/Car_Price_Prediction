import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Grid2 as Grid,
  MenuItem,
  TextField,
  Typography
} from "@mui/material";
import type { DropdownOptions, VehicleFeatures } from "../types";

interface VehicleFormProps {
  options: DropdownOptions | null;
  loading: boolean;
  onSubmit: (features: VehicleFeatures) => void;
}

const emptyVehicle: VehicleFeatures = {
  make: "",
  model: "",
  manufacture_year: 2015,
  engine_capacity: "",
  local_foreign: "",
  transmission: ""
};

export default function VehicleForm({
  options,
  loading,
  onSubmit
}: VehicleFormProps) {
  const initialValues = useMemo<VehicleFeatures>(() => {
    if (!options) return emptyVehicle;
    return {
      make: options.makes[0] ?? "",
      model: options.models[0] ?? "",
      manufacture_year: options.manufacture_years[0] ?? 2015,
      engine_capacity: options.engine_capacities[0] ?? "",
      local_foreign: options.local_foreign_options[0] ?? "",
      transmission: options.transmissions[0] ?? ""
    };
  }, [options]);

  const [values, setValues] = useState<VehicleFeatures>(initialValues);
  const [errors, setErrors] = useState<Record<keyof VehicleFeatures, string>>({
    make: "",
    model: "",
    manufacture_year: "",
    engine_capacity: "",
    local_foreign: "",
    transmission: ""
  });

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const handleChange =
    (field: keyof VehicleFeatures) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      setValues((prev) => ({
        ...prev,
        [field]:
          field === "manufacture_year" ? Number(value) || prev[field] : value
      }));
      setErrors((prev) => ({ ...prev, [field]: "" }));
    };

  const validate = (): boolean => {
    const nextErrors: Record<keyof VehicleFeatures, string> = {
      make: "",
      model: "",
      manufacture_year: "",
      engine_capacity: "",
      local_foreign: "",
      transmission: ""
    };

    if (!values.make) nextErrors.make = "Required";
    if (!values.model) nextErrors.model = "Required";
    if (!values.engine_capacity) nextErrors.engine_capacity = "Required";
    if (!values.local_foreign) nextErrors.local_foreign = "Required";
    if (!values.transmission) nextErrors.transmission = "Required";
    if (
      !values.manufacture_year ||
      values.manufacture_year < 1980 ||
      values.manufacture_year > 2035
    ) {
      nextErrors.manufacture_year = "Enter a valid year";
    }

    setErrors(nextErrors);
    return Object.values(nextErrors).every((msg) => msg === "");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit(values);
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Typography variant="h6" mb={2}>
        Vehicle Details
      </Typography>
      <Grid container columnSpacing={2} rowSpacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            select
            label="Make"
            value={values.make}
            onChange={handleChange("make")}
            fullWidth
            required
            helperText={errors.make}
            error={Boolean(errors.make)}
          >
            {(options?.makes ?? []).map((make) => (
              <MenuItem key={make} value={make}>
                {make}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            select
            label="Model"
            value={values.model}
            onChange={handleChange("model")}
            fullWidth
            required
            helperText={errors.model}
            error={Boolean(errors.model)}
          >
            {(options?.models ?? []).map((model) => (
              <MenuItem key={model} value={model}>
                {model}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            select
            label="Manufacture Year"
            value={values.manufacture_year}
            onChange={handleChange("manufacture_year")}
            fullWidth
            required
            helperText={errors.manufacture_year || "Year vehicle was built"}
            error={Boolean(errors.manufacture_year)}
          >
            {(options?.manufacture_years ?? []).map((year) => (
              <MenuItem key={year} value={year}>
                {year}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            select
            label="Engine Capacity"
            value={values.engine_capacity}
            onChange={handleChange("engine_capacity")}
            fullWidth
            required
            helperText={errors.engine_capacity}
            error={Boolean(errors.engine_capacity)}
          >
            {(options?.engine_capacities ?? []).map((capacity) => (
              <MenuItem key={capacity} value={capacity}>
                {capacity}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            select
            label="Local/Foreign"
            value={values.local_foreign}
            onChange={handleChange("local_foreign")}
            fullWidth
            required
            helperText={errors.local_foreign}
            error={Boolean(errors.local_foreign)}
          >
            {(options?.local_foreign_options ?? []).map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            select
            label="Transmission"
            value={values.transmission}
            onChange={handleChange("transmission")}
            fullWidth
            required
            helperText={errors.transmission}
            error={Boolean(errors.transmission)}
          >
            {(options?.transmissions ?? []).map((transmission) => (
              <MenuItem key={transmission} value={transmission}>
                {transmission}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>
      <Button
        type="submit"
        variant="contained"
        size="large"
        sx={{ mt: 3 }}
        disabled={loading || !options}
      >
        {loading ? "Estimating..." : "Estimate Price"}
      </Button>
    </Box>
  );
}


