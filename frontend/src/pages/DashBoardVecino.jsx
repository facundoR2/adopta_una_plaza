import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import Icon from '../components/Icon';
import TarjetaPlaza from '../components/TarjetaPlaza.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatearFecha, hoyISO } from '../utils/fechas.js';
import CalendarioActividades from '../components/CalendarioActividades.jsx';
import AvanceFormulario from '../components/AvanceFormulario.jsx';
import { getMisActividades, getMisPlazas } from '../services/actividadService.js';
import { getAvancesPorActividad } from '../services/avanceService.js';
import '../styles/pages/Dashboard.css';
import styles from '../styles/pages/DashBoardVecino.module.css';
 
const ETIQUETAS_ESTADO = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  completada: 'Completada',
  cancelada: 'Cancelada',
};


const USAR_EJEMPLOS = true;
const JORNADAS_ANTERIORES_EJEMPLO = [
  { id: 'ej-1', jornada: 'Jornada 2025 · Primavera', plaza: { nombre: 'Plaza Don Bosco', barrio: 'Centro' }, avances: 9, horas: 24 },
  { id: 'ej-2', jornada: 'Jornada 2025 · Otoño', plaza: { nombre: 'Plaza Almirante Brown', barrio: 'Centro' }, avances: 6, horas: 16 },
  { id: 'ej-3', jornada: 'Jornada 2024', plaza: { nombre: 'Plaza Mafalda', barrio: 'Chacra II' }, avances: 4, horas: 10 },
];

// La actividad puede traer la plaza como objeto poblado o como id
function idDePlaza(actividad) {
  return String(actividad.plaza?._id ?? actividad.plaza ?? '');
}

// Cuántas actividades tiene una plaza y cuál es la próxima que todavía no se hizo
function resumenDePlaza(plazaId, actividades, hoy) {
  const propias = actividades.filter((a) => idDePlaza(a) === String(plazaId) && a.estado !== 'cancelada');
  const proxima = propias
    .filter((a) => a.estado !== 'completada' && String(a.fechaProgramada).slice(0, 10) >= hoy)
    .sort((a, b) => String(a.fechaProgramada).localeCompare(String(b.fechaProgramada)))[0];
  return { total: propias.length, proxima };
}

export default function DashBoardVecino() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const hoy = hoyISO();
  const [actividades, setActividades] = useState([]);
  const [plazas, setPlazas] = useState([]); // un usuario puede participar en varias plazas
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
 
  const [actividadSeleccionada, setActividadSeleccionada] = useState(null);
  const [avances, setAvances] = useState([]);
  const [cargandoAvances, setCargandoAvances] = useState(false);
 
  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    try {
      const [misActividades, misPlazas] = await Promise.all([
        getMisActividades(),
        getMisPlazas()
      ]);
      setActividades(misActividades || []);
      setPlazas(misPlazas || []);
    } catch (err) {
      console.error('Error cargando el dashboard de vecino:', err);
      setError('No se pudieron cargar tus datos. Intentá de nuevo en unos segundos.');
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => {
    cargarDatos();
  }, [])
 
  const abrirActividad = async (actividad) => {
    setActividadSeleccionada(actividad);
    setCargandoAvances(true);
    try {
      const data = await getAvancesPorActividad(actividad._id);
      setAvances(data);
    } catch (err) {
      console.error(err);
      setAvances([]);
    } finally {
      setCargandoAvances(false);
    }
  };
 
  const cerrarModal = () => {
    setActividadSeleccionada(null);
    setAvances([]);
  };
 
  const handleAvanceCreado = () => {
    // Refresca la lista de avances de la actividad abierta, sin cerrar el modal
    if (actividadSeleccionada) abrirActividad(actividadSeleccionada);
  };
 
  return (
    <div className="vecino-dashboard">
 
      <div className="dashboard-container">
        <section className="dashboard-hero">
          <div className="hero-copy">
            <p className="eyebrow">Hola, {user?.nombre || 'vecino'}</p>
            <h1>Mis plazas</h1>
            <p className="hero-text">Acá ves las plazas donde participás, sus próximas jornadas y tus avances.</p>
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
          <section className="dashboard-panel" aria-labelledby="titulo-mis-plazas">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Donde participás</p>
                <h2 id="titulo-mis-plazas">Plazas que cuidás</h2>
              </div>
            </div>

            {plazas.length === 0 && !error && (
              <p className="no-data">Todavía no participás en ninguna plaza. Elegí una y sumate como voluntario.</p>
            )}
            <div className={styles.grilla}>
              {plazas.map((plaza) => {
                const { total, proxima } = resumenDePlaza(plaza._id, actividades, hoy);
                return (
                  <TarjetaPlaza key={plaza._id} plaza={plaza}>
                    <p className={styles.dato}>
                      {proxima ? `Próxima jornada: ${formatearFecha(proxima.fechaProgramada)}` : 'Sin jornadas programadas'}
                    </p>
                    <p className={styles.dato}>{total} {total === 1 ? 'actividad' : 'actividades'}</p>
                    {plaza.uId != null && (
                      <button className="btn-secondary" type="button" onClick={() => navigate(`/plazas/${plaza.uId}`)}>
                        Ver plaza
                      </button>
                    )}
                  </TarjetaPlaza>
                );
              })}
              <div className={styles.sumarme}>
                <span className={styles.mas}><Plus aria-hidden="true" /></span>
                <p>{plazas.length === 0 ? '¿Querés cuidar una plaza?' : '¿Querés cuidar otra plaza?'}</p>
                <button className="btn-primary" type="button" onClick={() => navigate('/adoptar-plaza')}>
                  {plazas.length === 0 ? 'Participá como voluntario' : 'Sumarme a otra plaza'}
                </button>
              </div>
            </div>
          </section>

          <section className="dashboard-panel activity-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Jornadas de trabajo</p>
                <h2>Actividades de mis plazas</h2>
              </div>
            </div>
 
            <CalendarioActividades
              actividades={actividades}
              userRole={user?.rol || 'vecino'}
              onSelectFecha={(fecha, lista) => {
                if (lista.length === 1) abrirActividad(lista[0]);
              }}
            />
 
            <div className="lista-actividades-vecino" style={{ marginTop: '1.5rem' }}>
              {actividades.length === 0 ? (
                <p className="no-data">Todavía no hay actividades programadas en tus plazas.</p>
              ) : (
                [...actividades].sort((a, b) => String(a.fechaProgramada).localeCompare(String(b.fechaProgramada))).map((act) => (
                  <div key={act._id} className="actividad-item-card">
                    <div className="card-header-info">
                      <h4>{act.nombre}</h4>
                      <span className={`badge-estado ${act.estado}`}>{ETIQUETAS_ESTADO[act.estado] ?? act.estado}</span>
                    </div>
                    <p className="plaza-nombre">{act.plaza?.nombre ? `${act.plaza.nombre} · ` : ''}{formatearFecha(act.fechaProgramada)}</p>
                    <button className="btn-secondary" type="button" onClick={() => abrirActividad(act)}>
                      <Icon name="camera" /> Ver y subir avances
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {USAR_EJEMPLOS && (
            <section className="dashboard-panel" aria-labelledby="titulo-historial">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Tu recorrido</p>
                  <h2 id="titulo-historial">Mis jornadas anteriores</h2>
                </div>
              </div>
              <div className={styles.grilla}>
                {JORNADAS_ANTERIORES_EJEMPLO.map((j) => (
                  <TarjetaPlaza key={j.id} plaza={j.plaza} insignia="Ejemplo">
                    <p className={styles.dato}>{j.jornada}</p>
                    <p className={styles.dato}>{j.avances} avances · {j.horas} h</p>
                    <span className={styles.finalizada}>Finalizada</span>
                  </TarjetaPlaza>
                ))}
              </div>
            </section>
          )}
          </>
        )}
      </div>
 
      {/* --- MODAL: avances de la actividad seleccionada --- */}
      {actividadSeleccionada && (
        <div className="modal-overlay">
          <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-avances-titulo">
            <h3 id="modal-avances-titulo"><Icon name="camera" /> Avances: {actividadSeleccionada.nombre}</h3>
 
            <AvanceFormulario
              actividadId={actividadSeleccionada._id}
              onAvanceCreado={handleAvanceCreado}
            />
 
            <div className="avances-lista" style={{ marginTop: '1.5rem' }}>
              <h4>Avances subidos</h4>
              {cargandoAvances ? (
                <p className="texto-cargando">Cargando avances...</p>
              ) : avances.length === 0 ? (
                <p className="no-data">Todavía no hay avances subidos para esta actividad.</p>
              ) : (
                avances.map((avance) => (
                  <div key={avance._id} className="avance-item">
                    <p className="avance-autor">
                      <strong>{avance.usuario?.nombre || 'Usuario'}</strong>
                      {' — '}
                      {avance.createdAt ? new Date(avance.createdAt).toLocaleDateString('es-AR') : ''}
                    </p>
                    {avance.texto && <p>{avance.texto}</p>}
                    {avance.fotos?.length > 0 && (
                      <div className="preview-imagenes">
                        {avance.fotos.map((url, i) => (
                          <img key={url + i} src={url} alt={`Avance ${i + 1}`} style={{ maxWidth: '120px', borderRadius: '8px' }} />
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
 
            <div className="modal-actions">
              <button className="btn-cancel" onClick={cerrarModal}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
 
    </div>
  )
}