import { Link } from 'react-router-dom';
import { rutaPorRol, useAuth } from '../context/AuthContext';
import '../styles/components/Footer.css';
import { MapPin, Mail } from 'lucide-react';
function Footer() {
  const { user } = useAuth()
  const año = new Date().getFullYear()
  return (
    <footer className="main-footer">
      <div className="footer-container">
        <div className="footer-col">
          <h3>Adoptá una Plaza</h3>
          <p>Iniciativa comunitaria para cuidar, poner en valor y mantener los espacios verdes de Río Grande.</p>
        </div>

        <div className="footer-col">
          <h4>Navegación</h4>
          <ul>
            <li><Link className="footer-link" to="/plazas">Ver Plazas</Link></li>
            <li><Link className='footer-link' to="/bases">Bases y condiciones</Link></li>
            <li><a href="#actividades">Calendario de Actividades</a></li>
            <li>
              {user
              ? <Link className='footer-link' to={rutaPorRol(user.rol)}>Mi panel</Link>
            : <Link className='footer-link' to="/registro">Crear cuenta</Link>}
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contacto</h4>
          <div className='footer-row'>
            <p><MapPin className='footer-icon'></MapPin> Río Grande, Tierra del Fuego</p>
            
          </div>
          <div className='footer-row'>
            <p><Mail className='footer-icon'></Mail> contacto@adoptaunaplaza.org</p>
          </div>
          
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {año} Adoptá una Plaza. Todos los derechos reservados.</p>
      </div>
    </footer>
  )
}

export default Footer
