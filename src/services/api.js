import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

// ─── Instancia JWT (para /usuario/** y /admin/**) ────────────────────────────
export const apiJwt = axios.create({ baseURL: BASE_URL });

apiJwt.interceptors.request.use((config) => {
  const jwt = localStorage.getItem('jwt');
  if (jwt) config.headers['Authorization'] = `Bearer ${jwt}`;
  return config;
});

apiJwt.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      // Limpiar TODA la sesión — incluyendo `usuario` — antes de redirigir.
      // Sin esto, AuthContext lee `usuario` del localStorage al recargar,
      // considera que hay sesión activa y redirige de vuelta a /dashboard,
      // que vuelve a llamar la API con JWT vencido → loop 401 infinito.
      localStorage.removeItem('jwt');
      localStorage.removeItem('apiKey');
      localStorage.removeItem('usuario');
      // replace() en vez de href: evita que /login quede en el historial
      // (back-button no vuelve al estado roto) y corta el loop de navegación.
      window.location.replace('/login');
    }
    return Promise.reject(err);
  }
);

// ─── Instancia API Key (para /servicios/**) ──────────────────────────────────
export const apiKey = axios.create({ baseURL: BASE_URL });

apiKey.interceptors.request.use((config) => {
  const key = localStorage.getItem('apiKey');
  if (key) config.headers['X-API-Key'] = key;
  return config;
});

// ─── Auth endpoints ──────────────────────────────────────────────────────────
export const authService = {
  login: (data) => axios.post(`${BASE_URL}/auth/login`, data),
  registro: (data) => axios.post(`${BASE_URL}/auth/registro`, data),
};

// ─── Usuario endpoints ───────────────────────────────────────────────────────
export const usuarioService = {
  perfil: () => apiJwt.get('/usuario/perfil'),
  // GET /usuario/api-key no existe: el API Key es one-way (BCrypt).
  // Solo se puede regenerar (obtener uno nuevo). No hay "ver el actual".
  regenerarApiKey: () => apiJwt.post('/usuario/api-key/regenerar'),
  cambiarPlan: (planId) => apiJwt.post('/usuario/cambiar-plan', { planId }),
  historialConsumo: (page = 1, size = 20) =>
    apiJwt.get(`/usuario/consumo?page=${page}&size=${size}`),
  resumenConsumo: () => apiJwt.get('/usuario/consumo/resumen'),
};

// ─── Servicios endpoints (usan API Key) ──────────────────────────────────────
export const serviciosService = {
  consultarDni: (dni) => apiKey.post('/servicios/reniec/dni', { dni }),
  consultarRuc: (ruc) => apiKey.post('/servicios/sunat/ruc', { ruc }),
  enviarSms: (data) => apiKey.post('/servicios/sms/enviar', data),
  enviarCorreo: (data) => apiKey.post('/servicios/correo/enviar', data),
};

// ─── Admin endpoints ─────────────────────────────────────────────────────────
export const adminService = {
  listarPlanes: () => apiJwt.get('/admin/planes'),
  activarUsuario: (id) => apiJwt.put(`/admin/usuarios/${id}/activar`),
  desactivarUsuario: (id) => apiJwt.put(`/admin/usuarios/${id}/desactivar`),
  consumoGlobal: () => apiJwt.get('/admin/consumo/global'),
};
