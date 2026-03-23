import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const stored = localStorage.getItem('usuario');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback((datos) => {
    // datos: { jwt, apiKey, usuario, plan }
    localStorage.setItem('jwt', datos.jwt);
    if (datos.apiKey) localStorage.setItem('apiKey', datos.apiKey);
    localStorage.setItem('usuario', JSON.stringify({ ...datos.usuario, plan: datos.plan }));
    setUsuario({ ...datos.usuario, plan: datos.plan });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('jwt');
    localStorage.removeItem('apiKey');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }, []);

  const actualizarPlan = useCallback((nuevoPlan, nuevoJwt) => {
    if (nuevoJwt) localStorage.setItem('jwt', nuevoJwt);
    setUsuario((prev) => {
      const updated = { ...prev, plan: { ...prev.plan, nombre: nuevoPlan } };
      localStorage.setItem('usuario', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Sincronización entre pestañas: cuando el interceptor de api.js (u otra pestaña)
  // elimina 'jwt' o 'usuario' del localStorage, este listener detecta el cambio y
  // limpia el estado de React para que la UI refleje el logout sin requerir recarga.
  // El evento 'storage' solo se dispara en otras pestañas (no en la misma).
  useEffect(() => {
    const handleStorage = (e) => {
      if ((e.key === 'jwt' || e.key === 'usuario') && e.newValue === null) {
        // Otra pestaña eliminó jwt o usuario → limpiar estado local sin redirigir.
        // El BrowserRouter de esa pestaña se encargará de la redirección al ver usuario=null.
        setUsuario(null);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, login, logout, actualizarPlan }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
