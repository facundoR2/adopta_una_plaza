import React, { useRef, useState } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { createActividad, updateActividad, deleteActividad } from '../services/actividadService.js'
import { formatearFecha } from '../utils/fechas.js'
import styles from '../styles/components/ABMactividades.module.css'

// El modelo Actividad define 'en_proceso' (antes este ABM mandaba 'en_progreso' y el back lo rechazaba)
const ETIQUETAS_ESTADO = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  completada: 'Completada',
  cancelada: 'Cancelada',
}
const CLASE_ESTADO = {
  pendiente: styles.pendiente,
  en_proceso: styles.enProceso,
  completada: styles.completada,
  cancelada: styles.cancelada,
}

function idDePlaza(plaza) {
  return String(plaza._id || plaza.id)
}

// Con una sola plaza, ya viene elegida
function formularioVacio(plazas) {
  return { nombre: '', descripcion: '', fechaProgramada: '', plaza: plazas.length === 1 ? idDePlaza(plazas[0]) : '', estado: 'pendiente' }
}

export default function ABMactividades({ actividades = [], plazas = [], onActualizarLista }) {
  const [actividadEditar, setActividadEditar] = useState(null)
  const [formData, setFormData] = useState(() => formularioVacio(plazas))
  const [tareas, setTareas] = useState([]) // [{ _id?, descripcion, completada }]
  const [nuevaTarea, setNuevaTarea] = useState('')
  const [aviso, setAviso] = useState(null) // { tipo: 'ok' | 'error', texto }
  const [guardando, setGuardando] = useState(false)
  const formRef = useRef(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // ---- tareas (se guardan junto con la actividad) ----
  const agregarTarea = () => {
    const descripcion = nuevaTarea.trim()
    if (!descripcion) return
    setTareas((prev) => [...prev, { descripcion, completada: false }])
    setNuevaTarea('')
  }
  const alternarTarea = (indice) => setTareas((prev) => prev.map((t, i) => (i === indice ? { ...t, completada: !t.completada } : t)))
  const quitarTarea = (indice) => setTareas((prev) => prev.filter((_, i) => i !== indice))

  const handleTeclaTarea = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault() // Enter agrega la tarea; no envía todo el formulario
      agregarTarea()
    }
  }

  // ---- editar / cancelar ----
  const reiniciarFormulario = () => {
    setActividadEditar(null)
    setFormData(formularioVacio(plazas))
    setTareas([])
    setNuevaTarea('')
  }

  const handleStartEdit = (actividad) => {
    setActividadEditar(actividad._id)
    setFormData({
      nombre: actividad.nombre || '',
      descripcion: actividad.descripcion || '',
      fechaProgramada: String(actividad.fechaProgramada ?? '').slice(0, 10),
      plaza: String(actividad.plaza?._id || actividad.plaza || ''),
      estado: actividad.estado || 'pendiente',
    })
    setTareas((actividad.tareas ?? []).map((t) => ({ _id: t._id, descripcion: t.descripcion, completada: t.completada })))
    setNuevaTarea('')
    setAviso(null)
    if (formRef.current) formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }) // el formulario queda arriba: se lo acerca
  }

  // ---- crear / actualizar ----
  const handleSubmit = async (e) => {
    e.preventDefault()
    setAviso(null)
    if (!formData.plaza) {
      setAviso({ tipo: 'error', texto: 'Seleccioná una plaza.' })
      return
    }
    // si quedó texto escrito en "Nueva tarea" sin agregar, también se guarda
    const pendiente = nuevaTarea.trim()
    const tareasAGuardar = pendiente ? [...tareas, { descripcion: pendiente, completada: false }] : tareas

    setGuardando(true)
    try {
      if (actividadEditar) {
        await updateActividad(actividadEditar, { ...formData, tareas: tareasAGuardar })
      } else {
        const datosNuevos = { ...formData }
        delete datosNuevos.estado // una actividad nueva siempre arranca pendiente
        await createActividad({ ...datosNuevos, tareas: tareasAGuardar })
      }
      setAviso({ tipo: 'ok', texto: actividadEditar ? 'Actividad actualizada.' : 'Actividad creada.' })
      reiniciarFormulario()
      if (onActualizarLista) onActualizarLista()
    } catch (error) {
      setAviso({ tipo: 'error', texto: error.message })
    } finally {
      setGuardando(false)
    }
  }

  // ---- eliminar (el back todavía no tiene la ruta DELETE) ----
  const handleDelete = async (actividad) => {
    if (!window.confirm(`¿Eliminar "${actividad.nombre}"?`)) return
    setAviso(null)
    try {
      await deleteActividad(actividad._id)
      setAviso({ tipo: 'ok', texto: 'Actividad eliminada.' })
      if (onActualizarLista) onActualizarLista()
    } catch (error) {
      setAviso({ tipo: 'error', texto: error.message })
    }
  }

  return (
    <div className={styles.abm}>
      <div className={styles.encabezado}>
        <h2>Gestión de actividades</h2>
        <p>Creá, modificá o eliminá las jornadas comunitarias de tus plazas.</p>
      </div>

      {aviso && (
        <p className={`${styles.aviso} ${aviso.tipo === 'error' ? styles.avisoError : styles.avisoOk}`}
          role={aviso.tipo === 'error' ? 'alert' : 'status'}>
          {aviso.texto}
        </p>
      )}

      {/* ---------- FORMULARIO ---------- */}
      <section className={styles.tarjeta} ref={formRef}>
        <h3>{actividadEditar ? 'Editar actividad' : 'Nueva actividad'}</h3>
        <form onSubmit={handleSubmit} className={styles.formulario}>
          <div className={`${styles.campo} ${styles.completo}`}>
            <label htmlFor="abm-nombre">Nombre de la actividad</label>
            <input id="abm-nombre" type="text" name="nombre" value={formData.nombre} onChange={handleChange}
              placeholder="Ej: Jornada de poda y limpieza" required />
          </div>

          <div className={`${styles.campo} ${styles.completo}`}>
            <label htmlFor="abm-descripcion">Descripción</label>
            <textarea id="abm-descripcion" name="descripcion" value={formData.descripcion} onChange={handleChange} rows="3"
              placeholder="Herramientas necesarias, lugar de encuentro..." />
          </div>

          <div className={styles.campo}>
            <label htmlFor="abm-fecha">Fecha programada</label>
            <input id="abm-fecha" type="date" name="fechaProgramada" value={formData.fechaProgramada} onChange={handleChange} required />
          </div>

          <div className={styles.campo}>
            <label htmlFor="abm-plaza">Plaza</label>
            <select id="abm-plaza" name="plaza" value={formData.plaza} onChange={handleChange} required>
              <option value="">Seleccioná una plaza</option>
              {plazas.map((p) => (
                <option key={idDePlaza(p)} value={idDePlaza(p)}>{p.nombre}</option>
              ))}
            </select>
          </div>

          {actividadEditar && (
            <div className={styles.campo}>
              <label htmlFor="abm-estado">Estado</label>
              <select id="abm-estado" name="estado" value={formData.estado} onChange={handleChange}>
                {Object.entries(ETIQUETAS_ESTADO).map(([valor, etiqueta]) => (
                  <option key={valor} value={valor}>{etiqueta}</option>
                ))}
              </select>
            </div>
          )}

          {/* ---------- TAREAS: una sección más del formulario (antes era un modal aparte) ---------- */}
          <fieldset className={`${styles.tareas} ${styles.completo}`}>
            <legend>Tareas de la actividad</legend>
            <p className={styles.ayuda}>Es opcional: podés agregarlas ahora o más adelante.</p>

            {tareas.length === 0 ? (
              <p className={styles.vacio}>Todavía no hay tareas.</p>
            ) : (
              <ul className={styles.listaTareas}>
                {tareas.map((tarea, i) => (
                  <li key={tarea._id ?? `nueva-${i}`} className={styles.itemTarea}>
                    <label className={styles.checkTarea}>
                      <input type="checkbox" checked={tarea.completada} onChange={() => alternarTarea(i)} />
                      <span className={tarea.completada ? styles.tachado : ''}>{tarea.descripcion}</span>
                    </label>
                    <button type="button" className={styles.quitar} onClick={() => quitarTarea(i)}
                      aria-label={`Quitar la tarea: ${tarea.descripcion}`}>
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className={styles.agregar}>
              <label htmlFor="abm-nueva-tarea">Nueva tarea</label>
              <div className={styles.agregarFila}>
                <input id="abm-nueva-tarea" type="text" value={nuevaTarea} onChange={(e) => setNuevaTarea(e.target.value)}
                  onKeyDown={handleTeclaTarea} placeholder="Ej: Podar el sector norte" />
                <button type="button" className="btn-secondary" onClick={agregarTarea} disabled={!nuevaTarea.trim()}>
                  <Plus size={18} aria-hidden="true" /> Agregar
                </button>
              </div>
            </div>
          </fieldset>

          <div className={`${styles.botones} ${styles.completo}`}>
            <button type="submit" className="btn-primary" disabled={guardando}>
              {guardando ? 'Guardando…' : actividadEditar ? 'Guardar cambios' : 'Crear actividad'}
            </button>
            {actividadEditar && (
              <button type="button" className="btn-secondary" onClick={reiniciarFormulario}>
                <X size={18} aria-hidden="true" /> Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      {/* ---------- LISTADO: tabla en pantallas anchas, tarjetas en celular y tablet ---------- */}
      <section className={styles.tarjeta}>
        <h3>Actividades registradas</h3>
        {actividades.length === 0 ? (
          <p className={styles.vacio}>No hay actividades registradas todavía.</p>
        ) : (
          <table className={styles.tabla}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Plaza</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Tareas</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {actividades.map((act) => {
                const lista = act.tareas ?? []
                const hechas = lista.filter((t) => t.completada).length
                return (
                  <tr key={act._id || act.id}>
                    <td data-label="Nombre"><strong>{act.nombre}</strong></td>
                    <td data-label="Plaza">{act.plaza?.nombre || 'Plaza asignada'}</td>
                    <td data-label="Fecha">{act.fechaProgramada ? formatearFecha(act.fechaProgramada) : 'Sin fecha'}</td>
                    <td data-label="Estado">
                      <span className={`${styles.estado} ${CLASE_ESTADO[act.estado] ?? styles.pendiente}`}>
                        {ETIQUETAS_ESTADO[act.estado] || 'Pendiente'}
                      </span>
                    </td>
                    <td data-label="Tareas">{lista.length === 0 ? 'Sin tareas' : `${hechas} de ${lista.length}`}</td>
                    <td data-label="Acciones">
                      <div className={styles.acciones}>
                        <button type="button" className={styles.accion} onClick={() => handleStartEdit(act)}>
                          <Pencil size={16} aria-hidden="true" /> Editar
                        </button>
                        <button type="button" className={`${styles.accion} ${styles.eliminar}`} onClick={() => handleDelete(act)}>
                          <Trash2 size={16} aria-hidden="true" /> Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}