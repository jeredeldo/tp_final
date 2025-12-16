import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import Layout from './components/Layout';
import RutinaList from './components/RutinaList';
import RutinaDetail from './components/RutinaDetail';
import RutinaForm from './components/RutinaForm';
import theme from './theme'; // Import custom theme

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<RutinaList />} />
            <Route path="rutinas/nueva" element={<RutinaForm />} />
            <Route path="rutinas/:id" element={<RutinaDetail />} />
            <Route path="rutinas/:id/editar" element={<RutinaForm />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
