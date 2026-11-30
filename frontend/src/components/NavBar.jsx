import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Park, Bell, Menu, X, User, MapPin, LogOut, ChevronDown } from 'lucide-react'
import { useAuth, rutaPorRol } from '../context/AuthContext.jsx'
import '../styles/components/NavBar.css'

const ETIQUETA_PANEL = { vecino: 'Mis plazas', coordinador: 'Panel de coordinación', administrador: 'Administración' }

function NavBar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [isOpen, setIsOpen] = useState(false) // dropdown del usuario
  const [isMenuOpen, setIsMenuOpen] = useState(false) // menú hamburguesa (mobile)
  const [isVolOpen, setIsVolOpen] = useState(false) // menú desplegable de Voluntarios
  const menuRef = useRef(null)
  const navRef = useRef(null)
  const burgerRef = useRef(null)
  const volRef = useRef(null)

  const displayName = user?.nombre || 'Usuario'
  const panel = user ? rutaPorRol(user.rol) : null

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
      if (volRef.current && !volRef.current.contains(event.target)) {
        setIsVolOpen(false)
      }
      if (
        navRef.current && !navRef.current.contains(event.target) &&
        burgerRef.current && !burgerRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        setIsOpen(false)
        setIsVolOpen(false)
      }
    }
    document.addEventListener('pointerdown', handleClickOutside) // pointerdown: sirve para mouse y toque
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // Cierra los menús y navega: nada queda abierto tapando la pantalla siguiente
  const irA = (ruta) => {
    setIsMenuOpen(false)
    setIsOpen(false)
    setIsVolOpen(false)
    navigate(ruta)
  }

  // "Beneficios" es una sección de la página de inicio: el Layout baja hasta ella al ver el #beneficios en la URL
  const irABeneficios = () => irA({ pathname: '/', hash: '#beneficios' })

  const cerrarSesion = () => {
    setIsMenuOpen(false)
    setIsOpen(false)
    setIsVolOpen(false)
    logout() // AuthContext limpia la sesión y vuelve al inicio
  }

  // Reemplaza al prop "active": la página actual sale de la URL
  const esActivo = (ruta) => (ruta === '/' ? pathname === '/' : pathname.startsWith(ruta))
  const claseItem = (ruta) => `nav-item ${esActivo(ruta) ? 'active' : ''}`
  const aria = (ruta) => (esActivo(ruta) ? 'page' : undefined)

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        {/* Logo + nombre = un solo enlace al inicio (convención de todos los sitios). Es <span> y no <h1>: cada página ya tiene su propio <h1> */}
        <Link
          to="/"
          className="logo-container"
          aria-label="Adoptá una Plaza, ir al inicio"
          onClick={() => { setIsMenuOpen(false); setIsOpen(false) }}
        >
          <p className="logo-icon-container"><Park className="logo-icon" aria-hidden="true" /></p>
          <span className="logo-text">Adoptá una Plaza</span>
        </Link>
      </div>

      {/* Botón hamburguesa — solo visible en mobile vía CSS. Abrir un menú cierra el otro */}
      <button
        className="btn-hamburguesa"
        ref={burgerRef}
        type="button"
        aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={isMenuOpen}
        aria-controls="menu-principal"
        onClick={() => { setIsMenuOpen((prev) => !prev); setIsOpen(false); setIsVolOpen(false) }}
      >
        {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>

      <nav id="menu-principal" className={`navbar-center ${isMenuOpen ? 'open' : ''}`} ref={navRef} aria-label="Principal">
        <ul className="nav-links">
          <li>
            <button className={claseItem('/')} aria-current={aria('/')} type="button" onClick={() => irA('/')}>
              Inicio
            </button>
          </li>
          <li>
            <button className={claseItem('/plazas')} aria-current={aria('/plazas')} type="button" onClick={() => irA('/plazas')}>
              Plazas & Ranking
            </button>
          </li>
          {/* Voluntarios: menú desplegable. El admin no adopta plazas, así que no lo ve */}
          {user?.rol !== 'administrador' && (
            <li className="nav-dropdown" ref={volRef}>
              <button
                type="button"
                className={`nav-item nav-item-desplegable ${esActivo('/adoptar-plaza') ? 'active' : ''}`}
                aria-expanded={isVolOpen}
                onClick={() => { setIsVolOpen(!isVolOpen); setIsOpen(false) }}
              >
                Voluntarios <ChevronDown size={16} className={`chevron ${isVolOpen ? 'abierto' : ''}`} aria-hidden="true" />
              </button>
              {isVolOpen && (
                <ul className="submenu">
                  <li>
                    <button type="button" className="submenu-item" onClick={irABeneficios}>Beneficios</button>
                  </li>
                  <li>
                    <button type="button" className="submenu-item" onClick={() => irA('/adoptar-plaza')}>Adoptar una plaza</button>
                  </li>
                </ul>
              )}
            </li>
          )}
          {/* El calendario es personal: solo con sesión (y el admin no tiene) */}
          {user && user.rol !== 'administrador' && (
            <li>
              <button className="nav-item" type="button" onClick={() => irA(panel)}>
                Calendario
              </button>
            </li>
          )}
        </ul>
      </nav>

      <div className="navbar-right">
        <button className="btn-icon" title="Notificaciones" aria-label="Notificaciones" type="button">
          <Bell className="btn-icon-svg" aria-hidden="true" />
        </button>
        {user ? (
          <div className="user-profile-container" ref={menuRef}>
            <button
              title="Mi cuenta"
              className="user-profile"
              type="button"
              aria-label={`Menú de ${displayName}`}
              aria-expanded={isOpen}
              onClick={() => { setIsOpen(!isOpen); setIsMenuOpen(false); setIsVolOpen(false) }}
            >
              {user.avatar
                ? <img src={user.avatar} alt="" className="avatar" />
                : <span className="avatar avatar-vacio" aria-hidden="true"><User size="1em" /></span>}
              <span className="user-name">{displayName}</span>
            </button>
            {isOpen && (
              <div className="dropdown-menu">
                <button className="dropdown-item" type="button" onClick={() => irA(panel)}>
                  <MapPin size={18} aria-hidden="true" /> {ETIQUETA_PANEL[user.rol] ?? 'Mi panel'}
                </button>
                <button className="dropdown-item text-red" type="button" onClick={cerrarSesion}>
                  <LogOut size={18} aria-hidden="true" /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="btn-primary login-btn" type="button" onClick={() => irA('/login')}>
            Iniciar sesión
          </button>
        )}
      </div>
    </header>
  )
}

export default NavBar