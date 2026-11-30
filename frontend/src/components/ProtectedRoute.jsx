import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth, rutaPorRol } from '../context/AuthContext.jsx';

// Uso: <Route element={<ProtectedRoute roles={['coordinador']} />}> ...rutas... </Route>
export default function ProtectedRoute({ roles }) {
  const { user, loadingUser } = useAuth();
  const location = useLocation();

  // Mientras el servidor no responde NO sabemos si hay sesión: mostrar estado, no redirigir
  if (loadingUser) return <p role="status">Cargando…</p>;

  // Sin sesión: al login, recordando a dónde quería ir
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  // Con sesión pero rol incorrecto: a SU dashboard
  if (roles && !roles.includes(user.rol)) return <Navigate to={rutaPorRol(user.rol)} replace />;

  return <Outlet />;
}