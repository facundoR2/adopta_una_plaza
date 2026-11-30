import BasesContenido from '../components/BasesContenido.jsx'
import styles from '../styles/pages/BasesPage.module.css'

export default function BasesPage() {
  return (
    <>
      <h1 className={styles.titulo}>Bases y condiciones</h1>
      <p className={styles.lead}>
        Reglas del sistema más texto de ejemplo: las obligaciones y garantías deben ser revisadas por el área municipal antes de publicarse.
      </p>
      <div className={styles.contenedor}>
        <BasesContenido />
      </div>
    </>
  )
}