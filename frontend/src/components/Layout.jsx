import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import NavBar from './NavBar';
import BackButton from './BackButton';
import Footer from './Footer';
import VolverArriba from './VolverArriba';
import ErrorBoundary from '../components/ErrorBoundary';
import styles from '../styles/components/Layout.module.css';

export default function Layout() {
  const { pathname, hash, key } = useLocation();
  const mainRef = useRef(null);
  const primeraCarga = useRef(true);

  // En una SPA el navegador no recarga: hay que subir el scroll y mover el foco a mano,
  // para que teclado y lectores de pantalla sepan que cambió la página.
  useEffect(() => {
    const esPrimera = primeraCarga.current;
    primeraCarga.current = false;

    //enlace de seccion: si ya esta aca en seccion que quiere clickear, baja hasta ahi en vez de volver arriba.
    if (hash) {
      const destino = document.getElementById(hash.slice(1));
      if (destino) {
        const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        destino.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }
    if (esPrimera) return;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, hash, key]);

  return (
    <div className={styles.app}>
      <NavBar />
      <main ref={mainRef} tabIndex={-1} className={styles.main}>
        {pathname !== '/' && <BackButton />}
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>  
      </main>
      <Footer />
      <VolverArriba />
    </div>
  );
}