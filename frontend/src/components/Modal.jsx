import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import styles from '../styles/components/Modal.module.css'

// Modal con el <dialog> nativo y showModal(): trae foco atrapado, Escape, fondo inerte y devuelve el foco a quien lo abrió.
// "pie" es una función que recibe cerrar() y devuelve los botones de abajo (cerrar() hace la animación de salida).
export default function Modal({ titulo, onClose, pie, children }) {
  const dialogRef = useRef(null)
  const idTitulo = useId()
  const [saliendo, setSaliendo] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden' // la página de atrás no se desplaza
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
    if (event.target === event.currentTarget) cerrar() // el fondo oscuro cuenta como clic sobre el <dialog>
  }

  function alCancelar(event) {
    event.preventDefault() // Escape: se cierra con animación
    cerrar()
  }

  // createPortal: el <dialog> vive en <body>, fuera del formulario o la etiqueta desde donde se abrió.
  // (Si no, un clic dentro del modal activaría el <label> que lo contiene y tildaría su casilla.)
  return createPortal(
    <dialog
      ref={dialogRef}
      className={`${styles.modal} ${saliendo ? styles.saliendo : ''}`}
      aria-labelledby={idTitulo}
      onClick={alHacerClic}
      onCancel={alCancelar}
      onAnimationEnd={alTerminarAnimacion}
    >
      <div className={styles.contenido}>
        <header className={styles.encabezado}>
          <h2 id={idTitulo} className={styles.titulo}>{titulo}</h2>
          <button type="button" className={styles.cerrar} onClick={cerrar} aria-label="Cerrar">
            <X aria-hidden="true" />
          </button>
        </header>
        <div className={styles.cuerpo}>{children}</div>
        {pie && <footer className={styles.pie}>{pie(cerrar)}</footer>}
      </div>
    </dialog>,
    document.body
  )
}