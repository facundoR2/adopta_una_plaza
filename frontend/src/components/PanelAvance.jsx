import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { urlOptimizada } from '../services/Cloudinaryservice.js'
import { formatearMarcaDeTiempo } from '../utils/fechas.js'
import styles from '../styles/components/PanelAvance.module.css'

// Panel que se desliza desde la derecha. Usa el <dialog> nativo con showModal(), que ya trae:
// foco atrapado dentro, tecla Escape, fondo inerte, y devuelve el foco a la tarjeta al cerrar.
export default function PanelAvance({ avance, plazaNombre, onClose }) {
  const dialogRef = useRef(null)
  const [saliendo, setSaliendo] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden' // la página de atrás no se desplaza mientras el panel está abierto
    return () => {
      document.body.style.overflow = overflowAnterior
      if (dialog.open) dialog.close()
    }
  }, [])

  function cerrar() {
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducir) onClose()
    else setSaliendo(true) // primero se anima la salida; al terminar, onAnimationEnd desmonta
  }

  function alTerminarAnimacion() {
    if (saliendo) onClose()
  }

  function alHacerClic(event) {
    // un clic sobre el fondo oscuro cuenta como un clic sobre el propio <dialog>
    if (event.target === event.currentTarget) cerrar()
  }

  function alCancelar(event) {
    event.preventDefault() // Escape: se cierra con animación en vez de de golpe
    cerrar()
  }

  const fotos = avance.fotos ?? []

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.panel} ${saliendo ? styles.saliendo : ''}`}
      aria-labelledby="panel-avance-titulo"
      onClick={alHacerClic}
      onCancel={alCancelar}
      onAnimationEnd={alTerminarAnimacion}
    >
      <div className={styles.contenido}>
        <header className={styles.encabezado}>
          <div>
            <p className={styles.plaza}>{plazaNombre}</p>
            <h2 id="panel-avance-titulo" className={styles.titulo}>{avance.actividad?.nombre ?? 'Avance'}</h2>
            <p className={styles.meta}>
              {avance.usuario?.nombre ?? 'Voluntario'} · {formatearMarcaDeTiempo(avance.createdAt)}
            </p>
          </div>
          <button type="button" className={styles.cerrar} onClick={cerrar} aria-label="Cerrar">
            <X aria-hidden="true" />
          </button>
        </header>

        <div className={styles.cuerpo}>
          {avance.texto && <p className={styles.texto}>{avance.texto}</p>}
          {fotos.length > 0 && (
            <div className={styles.fotos}>
              {fotos.map((url, i) => (
                <img key={url + i} src={urlOptimizada(url, 900)} alt={`Foto ${i + 1} de ${fotos.length}`} loading="lazy" />
              ))}
            </div>
          )}
          {!avance.texto && fotos.length === 0 && <p className={styles.texto}>Este avance no tiene contenido.</p>}
        </div>
      </div>
    </dialog>
  )
}