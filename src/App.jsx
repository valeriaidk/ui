import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Dashboard from './pages/Dashboard';
import ServicioReniec from './pages/ServicioReniec';
import ServicioSunat from './pages/ServicioSunat';
import ServicioSms from './pages/ServicioSms';
import ServicioCorreo from './pages/ServicioCorreo';
import Docs from './pages/Docs';

function RutaProtegida({ children }) {
  const { usuario } = useAuth();
  return usuario ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { usuario } = useAuth();

  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login" element={usuario ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/registro" element={usuario ? <Navigate to="/dashboard" /> : <Registro />} />
      <Route path="/docs" element={<Docs />} />

      {/* Rutas protegidas */}
      <Route path="/dashboard" element={<RutaProtegida><Dashboard /></RutaProtegida>} />
      <Route path="/servicios/reniec" element={<RutaProtegida><ServicioReniec /></RutaProtegida>} />
      <Route path="/servicios/sunat" element={<RutaProtegida><ServicioSunat /></RutaProtegida>} />
      <Route path="/servicios/sms" element={<RutaProtegida><ServicioSms /></RutaProtegida>} />
      <Route path="/servicios/correo" element={<RutaProtegida><ServicioCorreo /></RutaProtegida>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={4000} hideProgressBar={false} />
      </BrowserRouter>
    </AuthProvider>
  );
}
