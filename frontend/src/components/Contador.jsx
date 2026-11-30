import { useEffect, useRef, useState } from 'react'

// Cuenta desde 0 hasta "hasta" cuando el número entra en pantalla (y solo la primera vez).
// Si el sistema pide menos movimiento, o el navegador no soporta IntersectionObserver, muestra el valor final directamente.
export default function Contador({ hasta, duracion = 1500 }) {
  const ref = useRef(null)
  const [valor, setValor] = useState(0)

  useEffect(() => {
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducir || !('IntersectionObserver' in window)) {
      setValor(hasta)
      return
    }

    let frame = 0
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return
      observador.disconnect() // solo cuenta una vez
      const inicio = performance.now()
      const paso = (ahora) => {
        const avance = Math.min((ahora - inicio) / duracion, 1)
        setValor(Math.round(hasta * (1 - Math.pow(1 - avance, 3)))) // arranca rápido y frena al final
        if (avance < 1) frame = requestAnimationFrame(paso)
      }
      frame = requestAnimationFrame(paso)
    }, { threshold: 0.4 })

    observador.observe(ref.current)
    return () => {
      observador.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [hasta, duracion])

  return <span ref={ref}>{valor.toLocaleString('es-AR')}</span>
}