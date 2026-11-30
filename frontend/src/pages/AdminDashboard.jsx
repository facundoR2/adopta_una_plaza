import { useEffect, useState } from 'react'
import '../styles/pages/Dashboard.css';
import { getNoticiasAdmin } from '../services/noticiaService.js';
import ABMNoticias from '../components/ABMNoticias.jsx';
import ABMJornadas from '../components/ABMJornadas.jsx';

export default function AdminDashboard({ user, onGoToHome, onGoToPlazas, onGoToLogin, onLogout }) {
  const [seccionActiva, setSeccionActiva] = useState('noticias'); // 'noticias' o 'jornadas'
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getNoticiasAdmin();
      setNoticias(data);
    } catch (err) {
      console.error('Error cargando el dashboard de admin:', err);
      setError('No se pudieron cargar las noticias. Intentá de nuevo en unos segundos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let componenteActivo = true;
    getNoticiasAdmin()
      .then((data) => {
        if (componenteActivo) setNoticias(data);
      })
      .catch((err) => {
        if (!componenteActivo) return;
        console.error('Error cargando el dashboard de admin:', err);
        setError('No se pudieron cargar las noticias. Intentá de nuevo en unos segundos.');
      })
      .finally(() => {
        if (componenteActivo) setLoading(false);
      });

    return () => {
      componenteActivo = false;
    };
  }, []);

  return (
      <div className="admin-dashboard">

        <main className="dashboard-container">
          {/*------seccion HERO--------- */}
          <section className="dashboard-hero">
            <div className="hero-copy">
              <p className="eyebrow">Dashboard administrador</p>
              <h1>Bienvenido, {user?.nombre || 'Administrador'}</h1>
              <p className="hero-text">
                Gestioná las noticias del programa y las jornadas de trabajo comunitario.
              </p>
            </div>
            <div className="hero-actions">
              <button
                  className={seccionActiva === 'noticias' ? 'btn-primary' : 'btn-secondary'}
                  type="button"
                  onClick={() => setSeccionActiva('noticias')}
              >
                Gestionar Noticias
              </button>
              <button
                  className={seccionActiva === 'jornadas' ? 'btn-primary' : 'btn-secondary'}
                  type="button"
                  onClick={() => setSeccionActiva('jornadas')}
              >
                Gestionar Jornadas
              </button>
            </div>
          </section>

          {error && (
              <section className="dashboard-panel error-panel">
                <p className="texto-error">{error}</p>
              </section>
          )}

          {loading ? (
              <p className="texto-cargando">Cargando...</p>
          ) : (
              <>
                {seccionActiva === 'noticias' && (
                    <section className="dashboard-panel">
                      <ABMNoticias noticias={noticias} onActualizarLista={cargarDatos} />
                    </section>
                )}

                {seccionActiva === 'jornadas' && (
                    <section className="dashboard-panel">
                      <ABMJornadas />
                    </section>
                )}
              </>
          )}
        </main>
      </div>
  )
}