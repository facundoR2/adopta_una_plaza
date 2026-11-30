import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import '../styles/pages/Dashboard.css';
import CalendarioActividades from '../components/CalendarioActividades.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getCoordActivitys, getMisPlazas } from '../services/actividadService.js';
import { urlOptimizada } from '../services/Cloudinaryservice.js';
import ABMactividades from '../components/ABMactividades.jsx';
import ABMtareas from '../components/ABMtareas.jsx';
import styles from '../styles/pages/CoordinatorDashboard.module.css';

//Tarea: Pegar imagenes para las noticias. link directo del cloudinary.
const noticias = [
  {
    id: 1,
    title: 'Nueva revista de plaza verde',
    subtitle: '20 asociados',
    description: 'Propuesta de acciones comunitarias para la próxima jornada.',
    imagen: '',
  },
  {
    id: 2,
    title: 'Se agrega cancha de básquet',
    subtitle: '20 asociados',
    description: 'Espacio deportivo para jóvenes y familias del barrio.',
    imagen: '',
  },
  {
    id: 3,
    title: 'Descubren grafitis críticos',
    subtitle: '20 asociados',
    description: 'Intervenciones artísticas y propuestas de mantenimiento.',
    imagen: '',
  },
]

export default function CoordinatorDashboard() {
  const { user } = useAuth(); 
  const navigate = useNavigate();
  const [actividades, setActividades] = useState([]);
  const [plazasCoordinador, setPlazasCoordinador] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [vistaActividades, setVistaActividades] = useState(false);
  const [vistaTareas, setVistaTareas] = useState('calendario'); //calendario o gestion.

  // silencioso = true: vuelve a pedir los datos SIN mostrar "Cargando..." (que desmontaba el calendario y le perdía el día elegido)
  const cargarDatos = async(silencioso = false) => {
    if (!silencioso) setLoading(true);
    setError(null);
    try {
      const [dataActividades, plazas] = await Promise.all([
        getCoordActivitys(),
        getMisPlazas()
      ]);
      setActividades(dataActividades.actividades || [] );
      setPlazasCoordinador(plazas || []);
    } catch (error) {
      console.error("Error cargando el dashboard:", error);
      setError('No se pudo cargar las actividades. Intenta denuevo en unos segundos');
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []); //array vacio para que se ejecute una vez al cargar pagina.

  // Cuando el calendario guarda una tarea, el back devuelve la actividad actualizada: se reemplaza en la lista sin recargar todo
  const reemplazarActividad = (actualizada) => {
    setActividades((anteriores) => anteriores.map((a) => (a._id === actualizada._id ? actualizada : a)));
  };

  // Sin plaza adoptada no se puede crear ninguna actividad (el back lo exige): se le ofrece adoptar una
  const tienePlazas = plazasCoordinador.length > 0;
  const sinPlazas = !loading && !error && !tienePlazas;

  return (
    <div className="coordinator-dashboard">

      <div className="dashboard-container">
        {/*------seccion HERO: el texto arriba y los botones debajo--------- */}
        <section className={`dashboard-hero ${styles.hero}`}>
          <div className="hero-copy">
            <p className="eyebrow">Sección coordinación</p>
            <h1>Bienvenido, {user?.nombre || 'Coordinador'}</h1>
            <p className="hero-text">
              {tienePlazas
                ? <>Coordinás: <strong>{plazasCoordinador.map((p) => p.nombre).join(', ')}</strong>. Gestioná sus actividades y seguí el progreso desde un solo lugar.</>
                : 'Gestioná noticias, actividades y el progreso de las plazas desde un solo lugar.'}
            </p>
          </div>
          {!loading && tienePlazas && (
            <div className={styles.acciones}>
              {/*Control de visibilidad de abm */}
              <button className={vistaActividades ? "btn-primary" : "btn-secondary"} type="button"
              onClick={() => setVistaActividades(!vistaActividades)}>
                {vistaActividades ? 'Ocultar gestión de actividades' : 'Gestionar actividades'}
              </button>
              <button className="btn-primary" type="button" onClick={() => setVistaActividades(true)}>
                Nueva actividad
              </button>
              <button className="btn-secondary" type="button" onClick={() => navigate('/adoptar-plaza')}>
                Adoptar otra plaza
              </button>
            </div>
          )}
        </section>

        {error && (
          <section className='dashboard-panel error-panel'>
            <p className='texto-error'>{error}</p>
          </section>
        )}

        {sinPlazas && (
          <section className="dashboard-panel" aria-labelledby="titulo-sin-plazas">
            <div className={styles.vacio}>
              <span className={styles.icono}><Icon name="tree" /></span>
              <h2 id="titulo-sin-plazas">Todavía no adoptaste ninguna plaza</h2>
              <p>
                Para crear actividades y seguir su progreso primero tenés que adoptar una plaza.
                Elegí cuál querés coordinar y cómo vas a participar.
              </p>
              <button className="btn-primary" type="button" onClick={() => navigate('/adoptar-plaza')}>
                Adoptar una plaza
              </button>
            </div>
          </section>
        )}

        {tienePlazas && vistaActividades && (
          <section className='dashboard-panel'>
            <ABMactividades
              actividades={actividades}
              plazas={plazasCoordinador}
              onActualizarLista={() => cargarDatos(true)}
            />
          </section>
        )}

        <section className="dashboard-panel news-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Noticias y blogs</p>
              <h2>Publicaciones recientes</h2>
            </div>
          </div>
          <div className={`news-grid ${styles.noticias}`}>
            {noticias.map((noticia) => (
              <article key={noticia.id} className="news-card">
                {/* La foto es un <img> posicionado sobre el bloque .news-card-image: respeta su tamaño y sus bordes asi no se desbordan como la ultima vez che */}
                <div className="news-card-image" style={{ position: 'relative', overflow: 'hidden' }}>
                  {noticia.imagen && (
                    <img
                      className={styles.fotoNoticia}
                      src={urlOptimizada(noticia.imagen, 600)}
                      alt=""
                      loading="lazy"
                      onError={(e) => { e.currentTarget.style.display = 'none' }}
                    />
                  )}
                </div>
                <div className="news-card-body">
                  <h3>{noticia.title}</h3>
                  <p className="news-card-meta">{noticia.subtitle}</p>
                  <p>{noticia.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {(loading || tienePlazas) && (
          <section className="dashboard-panel activity-panel">
            <div className={`panel-header ${styles.cabeceraPanel}`}>
              <div>
                <p className="eyebrow">Actividades y progresos</p>
                <h2>Seguimiento de tareas</h2>
              </div>
              <div className={styles.acciones}>
                <button className={vistaTareas === 'calendario' ? 'btn-primary' : 'btn-secondary'}
                type='button' onClick={() => setVistaTareas('calendario')}>Ver actividades (calendario)</button>
                <button className={vistaTareas === 'abm-tareas' ? 'btn-primary' : 'btn-secondary'}
                type='button' onClick={() => setVistaTareas('abm-tareas')}>Gestionar tareas</button>
              </div>
            </div>

            {loading ? (
              <p className='texto-cargando'>Cargando actividades...</p>
            ) : (
              <div className='contenido-dinamico'>
                {vistaTareas === 'calendario' && (
                  <CalendarioActividades
                    actividades={actividades}
                    userRole={user?.rol || 'coordinador'}
                    onActividadActualizada={reemplazarActividad}
                  />
                )}
                {vistaTareas === 'abm-tareas' && (
                <ABMtareas actividades={actividades} onActualizarLista={() => cargarDatos(true)} />
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}