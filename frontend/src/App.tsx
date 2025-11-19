import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import PriceEstimatorPage from "./pages/PriceEstimatorPage";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1d4ed8"
    },
    secondary: {
      main: "#0d9488"
    }
  },
  shape: {
    borderRadius: 12
  }
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <PriceEstimatorPage />
    </ThemeProvider>
  );
}

export default App;


