import { Component } from 'react'
import { useNavigate } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'
import styles from '../styles/components/ErrorBoundary.module.css';

// Lo que se ve cuando una pantalla falla
function PantallaDeError({ error, onReintentar }) {
  const navigate = useNavigate()

  function irAlInicio() {
    onReintentar() // limpia el error por si ya estamos en "/" (ahí la ruta no cambia y el error seguiría)
    navigate('/')
  }

  return (
    <section className={styles.caja} role="alert">
      <span className={styles.icono}><TriangleAlert aria-hidden="true" /></span>
      <h1 className={styles.titulo}>Algo salió mal en esta pantalla</h1>
      <p className={styles.texto}>
        Podés reintentar o volver al inicio. El resto de la aplicación sigue funcionando.
      </p>
      <div className={styles.acciones}>
        <button type="button" className="btn-primary" onClick={onReintentar}>Reintentar</button>
        <button type="button" className="btn-secondary" onClick={irAlInicio}>Volver al inicio</button>
      </div>
      {/* El detalle técnico solo se muestra mientras desarrollás, nunca a los usuarios */}
      {import.meta.env.DEV && <pre className={styles.detalle}>{String(error?.message ?? error)}</pre>}
    </section>
  )
}

// Un error boundary tiene que ser una CLASE: React todavía no ofrece una versión con hooks.
// Atrapa los errores que ocurren al DIBUJAR sus hijos. No atrapa los de eventos (onClick) ni los asíncronos (fetch).
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Error al dibujar la pantalla:', error, info.componentStack)
  }

  reintentar = () => this.setState({ error: null })

  render() {
    if (this.state.error) {
      return <PantallaDeError error={this.state.error} onReintentar={this.reintentar} />
    }
    return this.props.children
  }
}