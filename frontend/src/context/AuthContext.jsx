// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function boot() {
      try {
        if (!token) { setUser(null); return; }
        const me = await api.get('/me'); // backend expone /api/me
        if (mounted) setUser(me);
      } catch {
        api.setToken('');
        setToken('');
        setUser(null);
      } finally {
        if (mounted) setReady(true);
      }
    }
    boot();
    return () => { mounted = false; };
  }, [token]);

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    api.setToken(res.token);
    setToken(res.token);
    // /auth/login devuelve { token, usuario: { id, nombre, email, rol } }
    // al recargar la app, /me traerá el objeto extendido con Alumno, etc.
    setUser(res.usuario);
    return res.usuario;
  }

  function logout() {
    api.setToken('');
    setToken('');
    setUser(null);
  }

  return (
    <AuthCtx.Provider value={{ token, user, ready, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
