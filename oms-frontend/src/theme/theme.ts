import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2",
    },
    secondary: {
      main: "#00acc1",
    },
    background: {
      default: "#f4f6f8",
    },
  },

  typography: {
    fontFamily: "Roboto, Arial, sans-serif",

    h4: {
      fontWeight: 600,
    },

    h5: {
      fontWeight: 600,
    },

    button: {
      textTransform: "none",
    },
  },

  shape: {
    borderRadius: 10,
  },
});

export default theme;