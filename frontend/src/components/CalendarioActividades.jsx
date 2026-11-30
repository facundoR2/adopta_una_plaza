import React, { useState } from 'react'
import Calendar from 'react-calendar'
import { MapPin } from 'lucide-react'
import 'react-calendar/dist/Calendar.css'
import '../styles/components/CalendarioActividades.css' // se mantiene: otras pantallas (lista de "Mis plazas") reutilizan clases definidas ahí
import { actualizarTareas } from '../services/actividadService.js'
import styles from '../styles/components/CalendarioActividades.module.css'

const ETIQUETAS_ESTADO = { pendiente: 'Pendiente', en_proceso: 'En proceso', completada: 'Completada', cancelada: 'Cancelada' }
const CLASE_ESTADO = { pendiente: styles.pendiente, en_proceso: styles.enProceso, completada: styles.completada, cancelada: styles.cancelada }

function fechaISO(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

// Compara solo la parte 'YYYY-MM-DD': sirve igual si la fecha viene como '2026-11-14' o como '2026-11-14T00:00:00.000Z'
function mismoDia(actividad, fechaString) {
  return String(actividad.fechaProgramada).slice(0, 10) === fechaString
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// Color del día según sus actividades: manda la más urgente
function colorDelDia(actividadesDelDia) {
  if (actividadesDelDia.length === 0) return null
  const estados = actividadesDelDia.map((a) => a.estado)
  if (estados.includes('en_proceso')) return styles.diaEnProceso
  if (estados.includes('pendiente')) return styles.diaPendiente
  if (estados.every((e) => e === 'cancelada')) return styles.diaCancelada
  if (estados.every((e) => e === 'completada')) return styles.diaCompletada
  return styles.diaPendiente
}

export default function CalendarioActividades({ actividades = [], userRole, onSelectFecha, onActividadActualizada }) {
  const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date())
  const [guardando, setGuardando] = useState(null) // id de la actividad que se está guardando
  const [error, setError] = useState('')
  const puedeEditar = userRole === 'coordinador' // el back solo deja modificar tareas al coordinador

  const actividadesDelDia = actividades.filter((a) => mismoDia(a, fechaISO(fechaSeleccionada)))

  const handleDateChange = (fecha) => {
    setFechaSeleccionada(fecha)
    setError('')
    if (onSelectFecha) {
      onSelectFecha(fecha, actividades.filter((a) => mismoDia(a, fechaISO(fecha))))
    }
  }

  const claseDelTile = ({ date, view }) => {
    if (view !== 'month') return null
    const color = colorDelDia(actividades.filter((a) => mismoDia(a, fechaISO(date))))
    return color ? `${styles.conActividad} ${color}` : null
  }

  // Tildar una tarea ahora SE GUARDA: se manda la lista completa al back y se actualiza la actividad en el panel
  const alternarTarea = async (actividad, tareaId) => {
    if (!puedeEditar || guardando) return
    const tareas = (actividad.tareas ?? []).map((t) => (t._id === tareaId ? { ...t, completada: !t.completada } : t))
    setGuardando(actividad._id)
    setError('')
    try {
      const actualizada = await actualizarTareas(actividad._id, tareas)
      if (onActividadActualizada) onActividadActualizada(actualizada)
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(null)
    }
  }

  return (
    <div className={styles.calendario}>
      <h2 className={styles.titulo}>Calendario de jornadas</h2>

      <div className={styles.layout}>
        <div>
          <Calendar
            onChange={handleDateChange}
            value={fechaSeleccionada}
            locale="es-AR"
            prev2Label={null}
            next2Label={null}
            navigationLabel={({ label }) => capitalizar(label)}
            formatShortWeekday={(locale, fecha) => fecha.toLocaleDateString('es-AR', { weekday: 'short' }).replace('.', '')}
            tileClassName={claseDelTile}
          />
          <ul className={styles.leyenda} aria-label="Significado de los colores">
            <li><span className={`${styles.punto} ${styles.diaPendiente}`} /> Pendiente</li>
            <li><span className={`${styles.punto} ${styles.diaEnProceso}`} /> En proceso</li>
            <li><span className={`${styles.punto} ${styles.diaCompletada}`} /> Completada</li>
            <li><span className={`${styles.punto} ${styles.diaCancelada}`} /> Cancelada</li>
          </ul>
        </div>

        <div className={styles.resumen}>
          <h3 className={styles.fecha}>
            {capitalizar(fechaSeleccionada.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }))}
          </h3>

          {error && <p className={styles.error} role="alert">{error}</p>}

          {actividadesDelDia.length === 0 ? (
            <p className={styles.sinActividad}>No hay actividades programadas para este día.</p>
          ) : (
            actividadesDelDia.map((act) => {
              const tareas = act.tareas ?? []
              const hechas = tareas.filter((t) => t.completada).length
              return (
                <article key={act._id} className={`${styles.actividad} ${CLASE_ESTADO[act.estado] ?? styles.pendiente}`}>
                  <header className={styles.cabecera}>
                    <h4 className={styles.nombre}>{act.nombre || 'Actividad programada'}</h4>
                    <span className={styles.estado}>{ETIQUETAS_ESTADO[act.estado] ?? 'Pendiente'}</span>
                  </header>
                  <p className={styles.plaza}><MapPin size={16} aria-hidden="true" /> {act.plaza?.nombre || 'Plaza asignada'}</p>
                  {act.descripcion && <p className={styles.descripcion}>{act.descripcion}</p>}

                  <div className={styles.tareasBloque}>
                    <div className={styles.tareasTitulo}>
                      <h5>Tareas a completar</h5>
                      {tareas.length > 0 && <span>{hechas} de {tareas.length}</span>}
                    </div>
                    {tareas.length > 0 ? (
                      <>
                        <progress className={styles.progreso} value={hechas} max={tareas.length} aria-label="Tareas completadas" />
                        <ul className={styles.listaTareas}>
                          {tareas.map((tarea) => (
                            <li key={tarea._id}>
                              <label className={styles.tarea} title={puedeEditar ? undefined : 'Solo el coordinador puede marcar tareas'}>
                                <input
                                  type="checkbox"
                                  checked={Boolean(tarea.completada)}
                                  disabled={!puedeEditar || guardando === act._id}
                                  onChange={() => alternarTarea(act, tarea._id)}
                                />
                                <span className={tarea.completada ? styles.tachado : ''}>{tarea.descripcion}</span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p className={styles.sinTareas}>Esta actividad no tiene tareas.</p>
                    )}
                  </div>
                </article>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}