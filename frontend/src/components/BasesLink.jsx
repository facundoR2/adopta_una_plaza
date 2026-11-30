import { useState } from 'react'
import Modal from './Modal.jsx'
import BasesContenido from './BasesContenido.jsx'
import styles from '../styles/components/BasesLink.module.css'

// Un botón con aspecto de enlace que abre las bases y condiciones en un modal: no se sale de la pantalla ni se pierde lo escrito.
// Si recibe "onAceptar", el modal ofrece un botón "Acepto las bases".
export default function BasesLink({ children = 'bases y condiciones', onAceptar }) {
  const [abierto, setAbierto] = useState(false)

  return (
    <>
      <button type="button" className={styles.enlace} onClick={() => setAbierto(true)}>{children}</button>
      {abierto && (
        <Modal
          titulo="Bases y condiciones"
          onClose={() => setAbierto(false)}
          pie={(cerrar) => (
            <>
              <button type="button" className="btn-secondary" onClick={cerrar}>Cerrar</button>
              {onAceptar && (
                <button type="button" className="btn-primary" onClick={() => { onAceptar(); cerrar() }}>
                  Acepto las bases
                </button>
              )}
            </>
          )}
        >
          <BasesContenido />
        </Modal>
      )}
    </>
  )
}