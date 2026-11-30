import Icon from './Icon.jsx'
import styles from '../styles/components/BasesContenido.module.css'

const secciones = [
  ['Reglas al subir avances', 'camera', ['Solo podés subir avances en plazas que adoptaste y mientras la jornada esté activa.', 'Cada avance lleva texto, al menos una foto, o ambos, y se asocia a una actividad de la plaza.', 'Las fotos deben ser JPG, PNG o WebP de hasta 10 MB.']],
  ['Obligaciones del participante', 'clock', ['Asistir a las jornadas a las que se inscribió o avisar con anticipación.', 'Cuidar el material y las instalaciones.', 'Respetar a vecinos, coordinadores y otros equipos.']],
  ['Garantías del programa', 'shield', ['Podés participar en más de una plaza, y una plaza puede tener varios voluntarios.', 'Al terminar la jornada se abre la votación y ya no se crean actividades ni se suben avances.', 'Tu contraseña se guarda cifrada.']],
]

export default function BasesContenido() {
  return (
    <div className={styles.lista}>
      {secciones.map(([titulo, icono, items]) => (
        <section className={styles.card} key={titulo}>
          <span className={styles.icono}><Icon name={icono} /></span>
          <h3 className={styles.subtitulo}>{titulo}</h3>
          <ul className={styles.items}>
            {items.map((texto) => <li key={texto}>{texto}</li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}