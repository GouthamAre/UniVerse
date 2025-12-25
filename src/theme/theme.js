import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2962ff', // A vibrant, modern blue
    },
    secondary: {
      main: '#f50057', // Retaining the energetic pink for accents
    },
    background: {
      default: '#f4f5f7',
      paper: 'rgba(255, 255, 255, 0.7)', // Make paper slightly transparent for the glass effect
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
      color: '#212121', // Darker heading for better contrast
    },
    h6: {
      fontWeight: 600,
      color: '#424242',
    },
    subtitle1: {
        fontWeight: 600,
    }
  },
  // Custom properties for our design system
  glow: {
    main: '0 0 8px rgba(41, 98, 255, 0.6), 0 0 16px rgba(41, 98, 255, 0.4)',
  },
  components: {
    MuiPaper: {
        styleOverrides: {
            root: {
                transition: 'box-shadow 0.3s ease-in-out, transform 0.2s ease-in-out',
            }
        }
    },
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          transition: 'box-shadow 0.3s ease-in-out',
          '&:hover': {
            boxShadow: '0 0 8px rgba(41, 98, 255, 0.6), 0 0 16px rgba(41, 98, 255, 0.4)',
          }
        }
      }
    }
  }
});

export default theme;
