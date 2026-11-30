import { Children, useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import styles from '../styles/components/Carrusel.module.css'

// Carrusel horizontal reutilizable. Cada hijo es una "diapositiva".
// El desplazamiento lo hace el navegador (scroll-snap): funciona con dedo, rueda, teclado y las flechas.
export default function Carrusel({ etiqueta, children }) {
  const pista = useRef(null)
  const [puedeIr, setPuedeIr] = useState({ anterior: false, siguiente: false })
  const cantidad = Children.count(children)

  const actualizar = useCallback(() => {
    const el = pista.current
    if (!el) return
    const anterior = el.scrollLeft > 4
    const siguiente = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    setPuedeIr((previo) => (previo.anterior === anterior && previo.siguiente === siguiente ? previo : { anterior, siguiente }))
  }, [])

  // Las flechas se habilitan o deshabilitan según haya más contenido a cada lado
  useEffect(() => {
    const el = pista.current
    el.addEventListener('scroll', actualizar, { passive: true })
    const observador = new ResizeObserver(actualizar) // también corre al empezar a observar
    observador.observe(el)
    return () => {
      el.removeEventListener('scroll', actualizar)
      observador.disconnect()
    }
  }, [actualizar, cantidad])

  function mover(direccion) {
    const el = pista.current
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: direccion * el.clientWidth * 0.85, behavior: reducir ? 'auto' : 'smooth' })
  }

  return (
    <div className={styles.carrusel} role="region" aria-roledescription="carrusel" aria-label={etiqueta}>
      <button type="button" className={`${styles.flecha} ${styles.anterior}`} onClick={() => mover(-1)}
        disabled={!puedeIr.anterior} aria-label="Anterior">
        <ChevronLeft aria-hidden="true" />
      </button>

      {/* tabIndex=0: con el foco acá, las flechas del teclado desplazan el carrusel */}
      <div className={styles.pista} ref={pista} tabIndex={0}>
        {Children.map(children, (hijo) => <div className={styles.item}>{hijo}</div>)}
      </div>

      <button type="button" className={`${styles.flecha} ${styles.siguiente}`} onClick={() => mover(1)}
        disabled={!puedeIr.siguiente} aria-label="Siguiente">
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  )
}