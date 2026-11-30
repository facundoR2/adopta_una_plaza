import Icon from './Icon.jsx'
import { urlOptimizada } from '../services/Cloudinaryservice.js'
import styles from '../styles/components/TarjetaPlaza.module.css'

// Tarjeta con foto, nombre y barrio. Lo que va debajo (fechas, botones, etc.) entra como hijos.
export default function TarjetaPlaza({ plaza, insignia, children }) {
  return (
    <article className={styles.tarjeta}>
      <div className={styles.foto}>
        {plaza.imagen ? <img src={urlOptimizada(plaza.imagen, 480)} alt="" loading="lazy" /> : <Icon name="tree" />}
        {insignia && <span className={styles.insignia}>{insignia}</span>}
      </div>
      <div className={styles.cuerpo}>
        <h3 className={styles.nombre}>{plaza.nombre}</h3>
        <p className={styles.barrio}>{plaza.barrio}</p>
        <div className={styles.pie}>{children}</div>
      </div>
    </article>
  )
}