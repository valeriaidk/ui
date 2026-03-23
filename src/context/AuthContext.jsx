import { createContext, useContext, useState, useCallback } from 'react';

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

  return (
    <AuthContext.Provider value={{ usuario, login, logout, actualizarPlan }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
