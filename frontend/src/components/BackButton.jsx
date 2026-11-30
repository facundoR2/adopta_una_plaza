import { useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import styles from '../styles/components/BackButton.module.css';

export default function BackButton({ fallback = '/' }) {
  const navigate = useNavigate();
  const location = useLocation();

  // key === 'default' => es la primera pantalla de la sesión: no hay "atrás" dentro de la app.
  // (history.length no sirve: cuenta también las páginas de otros sitios.)
  function volver() {
    if (location.key !== 'default') navigate(-1);
    else navigate(fallback);
  }

  return (
    <button type="button" className={styles.boton} onClick={volver}>
      <Icon name="back" />Volver
    </button>
  );
}