import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { logoutUser, verificarSesion } from '../services/usuarioService.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'user';

// Un solo lugar que sabe a dónde va cada rol (lo reutilizará el ProtectedRoute).
export const rutaPorRol = (rol) => {
    if (rol === 'coordinador') return '/dashboard-coordinador';
    if (rol === 'administrador') return '/dashboard-admin';
    return '/mis-plazas';
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    // Arranca en true y solo pasa a false cuando el servidor respondió.
    const [loadingUser, setLoadingUser] = useState(true);
    const navigate = useNavigate();

    // Único punto que limpia la sesión del lado del cliente.
    const clearSession = useCallback(() => {
        setUser(null);
        localStorage.removeItem(STORAGE_KEY);
    }, []);

    // Verifica la sesión real (cookie JWT) al cargar la app.
    useEffect(() => {
        let cancelled = false; // evita setState si el efecto se desmonta (StrictMode lo ejecuta dos veces en dev)

        const verificar = async () => {
            try {
                const data = await verificarSesion();
                if (cancelled) return;
                setUser(data.usuario);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data.usuario));
            } catch {
                if (!cancelled) clearSession();
            } finally {
                if (!cancelled) setLoadingUser(false);
            }
        };

        verificar();
        return () => { cancelled = true; };
    }, [clearSession]);

    const login = useCallback((userData) => {
        setUser(userData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
        navigate(rutaPorRol(userData?.rol));
    }, [navigate]);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } catch (err) {
            // Si el servidor ya no tenía sesión, el objetivo del usuario ya está cumplido.
            console.error('Error al cerrar sesion', err);
        } finally {
            clearSession();
            navigate('/');
        }
    }, [clearSession, navigate]);

    const value = useMemo(() => ({
        user,
        loadingUser,
        isAuthenticated: !!user,
        rol: user?.rol ?? null,
        login,
        logout,
    }), [user, loadingUser, login, logout]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === null) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
}