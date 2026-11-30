import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import styles from '../styles/pages/RequiereRegistroPage.module.css'

export default function RequiereRegistroPage() {
  const navigate = useNavigate()

  // Se explica el motivo y, si no hace nada, lo llevo al login a los 8 segundos
  useEffect(() => {
    const t = setTimeout(() => navigate('/login'), 8000)
    return () => clearTimeout(t)
  }, [navigate])

  return (
    <section className={styles.msg}>
      <span className={styles.icono}><Icon name="lock" /></span>
      <h1>Para votar necesitás una cuenta</h1>
      <p className={styles.texto}>Necesitamos saber quién vota. Te llevamos al ingreso en unos segundos.</p>
      <div className={styles.acciones}>
        <button className="btn-primary" type="button" onClick={() => navigate('/login')}>Ingresar ahora</button>
        <button className="btn-secondary" type="button" onClick={() => navigate('/registro')}>Crear cuenta</button>
      </div>
    </section>
  )
}