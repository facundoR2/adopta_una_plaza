import { useEffect, useState } from 'react'
import Carrusel from './Carrusel.jsx'
import PanelAvance from './PanelAvance.jsx'
import Icon from './Icon.jsx'
import { getAvancesPorPlaza } from '../services/avanceService.js'
import { urlOptimizada } from '../services/Cloudinaryservice.js'
import { formatearMarcaDeTiempo } from '../utils/fechas.js'
import styles from '../styles/components/AvancesPlaza.module.css'

// Todo dentro del botón son <span> (un <button> solo admite contenido en línea)
function TarjetaAvance({ avance, onAbrir }) {
  const fotos = avance.fotos ?? []
  return (
    <button type="button" className={styles.tarjeta} onClick={() => onAbrir(avance)}>
      <span className={styles.foto}>
        {fotos[0] ? <img src={urlOptimizada(fotos[0], 480)} alt="" loading="lazy" /> : <Icon name="camera" />}
        {fotos.length > 1 && <span className={styles.cantidad}>{fotos.length} fotos</span>}
      </span>
      <span className={styles.cuerpo}>
        <span className={styles.meta}>{avance.usuario?.nombre ?? 'Voluntario'} · {formatearMarcaDeTiempo(avance.createdAt)}</span>
        <span className={styles.titulo}>{avance.actividad?.nombre ?? 'Avance'}</span>
        {avance.texto && <span className={styles.texto}>{avance.texto}</span>}
      </span>
    </button>
  )
}

// Uso: <AvancesPlaza key={plaza._id} plazaId={plaza._id} plazaNombre={plaza.nombre} />
// (el "key" hace que al cambiar de plaza se reinicie el estado solo)
export default function AvancesPlaza({ plazaId, plazaNombre }) {
  const [avances, setAvances] = useState(null) // null = cargando
  const [error, setError] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)

  useEffect(() => {
    if (!plazaId) return
    let cancelado = false
    getAvancesPorPlaza(plazaId)
      .then((data) => { if (!cancelado) setAvances(data) })
      .catch((err) => { if (!cancelado) setError(err.message) })
    return () => { cancelado = true }
  }, [plazaId])

  return (
    <>
      <div className="detail-section-header">
        <h2>Avances recientes</h2>
        <p>Lo que los voluntarios fueron subiendo a esta plaza. Tocá uno para verlo completo.</p>
      </div>

      {avances === null && !error && <p role="status">Cargando avances…</p>}
      {error && <p className="status-text status-error" role="alert">{error}</p>}
      {avances?.length === 0 && <p className={styles.vacio}>Todavía no hay avances en esta plaza.</p>}
      {avances?.length > 0 && (
        <Carrusel etiqueta="Avances recientes">
          {avances.map((avance) => (
            <TarjetaAvance key={avance._id} avance={avance} onAbrir={setSeleccionado} />
          ))}
        </Carrusel>
      )}

      {seleccionado && (
        <PanelAvance avance={seleccionado} plazaNombre={plazaNombre} onClose={() => setSeleccionado(null)} />
      )}
    </>
  )
}