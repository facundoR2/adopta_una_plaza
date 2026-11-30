import { useEffect, useState } from 'react';
import Icon from './Icon';
import styles from '../styles/components/VolverArriba.module.css';

const UMBRAL = 300; // px de scroll a partir de los cuales aparece

export default function VolverArriba() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function alScrollear() {
      setVisible(window.scrollY > UMBRAL); // React ignora el setState si el valor no cambió
    }
    window.addEventListener('scroll', alScrollear, { passive: true });
    return () => window.removeEventListener('scroll', alScrollear);
  }, []);

  function subir() {
    // Respeta a quienes pidieron menos animaciones en su sistema
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducir ? 'auto' : 'smooth' });
  }

  // Oculto = no existe en el DOM: no recibe foco del teclado ni lo lee el lector de pantalla
  if (!visible) return null;

  return (
    <button type="button" className={styles.boton} onClick={subir} aria-label="Volver arriba">
      <Icon name="up" />
    </button>
  );
}