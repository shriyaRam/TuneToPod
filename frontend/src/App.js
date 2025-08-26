import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CssBaseline, ThemeProvider } from '@mui/material';
import { indigo, amber } from '@mui/material/colors';
import { createTheme } from "@mui/material/styles";

import HomePage from './pages/HomePage';
import StatisticsPage from './pages/StatsPage';

export const theme = createTheme({
    palette: {
        primary: indigo,
        secondary: amber,
    },
    typography: {
        fontFamily: ['Poppins', 'sans-serif'].join(','),
    }
});


export default function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/stats" element={<StatisticsPage />} />
                </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}
