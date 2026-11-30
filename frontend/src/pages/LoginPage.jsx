import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { useAuth, rutaPorRol } from '../context/AuthContext.jsx'
import { loginUser } from '../services/usuarioService'
import '../styles/pages/LoginPage.css'

const ESPACIO_PARA_ICONO = { paddingLeft: '3.5rem' }

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user, loadingUser, login } = useAuth()
  const navigate = useNavigate()

  // Ya tiene sesión: no tiene sentido mostrarle el login
  if (!loadingUser && user) return <Navigate to={rutaPorRol(user.rol)} replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await loginUser({ email, password })
      login(data.usuario) // actualiza la sesión de la app y navega al panel según el rol
    } catch (err) {
      setError(err.message || 'Credenciales inválidas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-shell">
        <section className="login-hero">
          <div>
            <span className="hero-badge">Plazas verdes • Comunidad activa</span>
            <h2>Tu espacio para cuidar y compartir el barrio</h2>
            <p>Accede para gestionar actividades, participar en iniciativas y conectar con tu comunidad.</p>
          </div>
          <div className="hero-footer">Adopta una plaza</div>
        </section>

        <section className="login-form">
          <button className="btn-link" type="button" onClick={() => navigate('/')}>
            <Icon name="back" /> Volver al inicio
          </button>

          <div className="form-header">
            <p className="eyebrow">Bienvenido de nuevo</p>
            <h1>Inicia sesión</h1>
            <p className="subtitle">Ingresa tus datos para continuar.</p>
          </div>

          <form className="login-form-fields" onSubmit={handleSubmit}>
            <div className="field">
              <span aria-hidden="true"><Icon name="mail" /></span>
              <input
                type="email"
                placeholder="Correo electrónico"
                aria-label="Correo electrónico"
                autoComplete="email"
                style={ESPACIO_PARA_ICONO}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="field">
              <span aria-hidden="true" style={ESPACIO_PARA_ICONO}><Icon name="lock" /></span>
              <input
                type="password"
                placeholder="Contraseña"
                aria-label="Contraseña"
                autoComplete="current-password"
                style={ESPACIO_PARA_ICONO}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            {/*pequeño span para mostrar errores, FALTA ERRORES personalizado para no mostrar RAW */}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Ingresando…' : 'Entrar'}
            </button>
            <div className="divider"><span>o</span></div>
            <button className="btn-secondary" type="button" onClick={() => navigate('/registro')}>
              Crear una cuenta
            </button>
          </form>

          <div className="extra-links">
            <span>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></span>
          </div>
        </section>
      </div>
    </div>
  )
}