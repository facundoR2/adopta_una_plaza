import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchPlazaById } from '../services/plazaService.js'
import { urlOptimizada } from '../services/Cloudinaryservice.js'
import Carrusel from '../components/Carrusel.jsx'
import AvancesPlaza from '../components/AvancesPlaza.jsx'
import Icon from '../components/Icon.jsx'
import styles from '../styles/pages/PlazaDetailPage.module.css'

const SIN_PLAZAS = [] //referencia asi no crea un array nuevo en cada render.

//Datos de EJEMPLO:

const pending = [
  { title: 'Colocar plantas', participants: 8, detail: 'Agregar macetas y arbustos en veredas.' },
  { title: 'Reparar luminarias', participants: 3, detail: 'Arreglar y reemplazar focos quemados.' },
  { title: 'Sembrar césped', participants: 12, detail: 'Reparar parches con tierra y semilla.' },
  { title: 'Instalar bancos', participants: 6, detail: 'Colocar 3 bancos nuevos en la entrada.' },
]


export default function PlazaDetailPage({ plazas = SIN_PLAZAS }) {
  const { id } = useParams()
 
  // uId es numérico en el modelo, pero useParams() siempre devuelve un
  // string — por eso comparo con String(p.uId), no con === directo.
  const plazaEnMemoria = plazas.find((p) => String(p.uId) === id)
 
  const [plaza, setPlaza] = useState(plazaEnMemoria || null)
  const [loading, setLoading] = useState(!plazaEnMemoria)
  const [error, setError] = useState(null)
  const [urlRota, setUrlRota] = useState(null) //si la imagen falla, muestra el fondo de siempre. por las dudas
 
  useEffect(() => {
    void import('../cards.css')
  }, [])
 
  useEffect(() => {
    // Si cambia el :id de la URL (por ejemplo, navegás de una plaza a otra
    // sin desmontar el componente) se vuelve  a resolverla.
    const encontrada = plazas.find((p) => String(p.uId) === id)
    if (encontrada) {
      setPlaza(encontrada)
      setLoading(false)
      setError(null)
      return
    }
 
    let cancelado = false
    setLoading(true)
    setError(null)
 
    fetchPlazaById(id)
      .then((data) => {
        if (!cancelado) setPlaza(data)
      })
      .catch((err) => {
        if (!cancelado) setError('No se pudo cargar esta plaza. Puede que ya no exista.')
        console.error(err)
      })
      .finally(() => {
        if (!cancelado) setLoading(false)
      })
 
    return () => { cancelado = true }
  }, [id, plazas])

  if (loading) {
    return (
      <div className='detail-page'>
        <div className='status-text'>Cargando plaza...</div>
      </div>
    )
  }

  if (error || !plaza) {
    return (
      <div className='detail-page'>
        <div className='status-text status-error'>{error || 'Plaza no encontrada'}</div>
      </div>
    )
  }

  const mostrarFoto = plaza.imagen && plaza.imagen !== urlRota
 
  return (
    <div className="detail-page">
 
      <section className="detail-hero">
        <div className="detail-image" style={{ position: 'relative', overflow: 'hidden'}}>
          {mostrarFoto && (
            <img
              className={styles.foto}
              src={urlOptimizada(plaza.imagen, 1200)}
              alt={`Foto de ${plaza.nombre}`}
              onError={() => setUrlRota(plaza.imagen)}
              />
          )}
        </div>
        <div className="detail-title-block">
          <span className="eyebrow">{plaza.barrio}</span>
          <h1>{plaza.nombre}</h1>
          <div className="detail-meta">
            <div>
              <span>Plaza N°</span>
              <strong>{plaza.uId}</strong>
            </div>
            <div>
              <span>Votos</span>
              <strong>{plaza.votos ?? 0}</strong>
            </div>
          </div>
        </div>
      </section>
 
      <section className="detail-content">

        <AvancesPlaza key={plaza._id} plazaId={plaza._id} plazaNombre={plaza.nombre} />

        <div className="detail-section-header" style={{ marginTop: 28}}>
          <h2>Tareas Pendientes</h2>
          <p>Lo que todavía falta hacer en la plaza.</p>
        </div>
 
        
        <Carrusel etiqueta="Tareas pendientes">
          {pending.map((t) => (
            <article key={t.title} className={styles.tarea}>
              <h3 className={styles.tareaTitulo}>{t.title}</h3>
              <p className={styles.tareaTexto}>{t.detail}</p>
              <p className={styles.tareaPie}><Icon name="users" /> {t.participants} participantes</p>
            </article>
          ))}
        </Carrusel>
      </section>
    </div>
  )
}