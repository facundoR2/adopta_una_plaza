import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import BasesLink from '../components/BasesLink.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { registerUser, loginUser } from '../services/usuarioService.js'
import styles from '../styles/pages/RegisterPage.module.css'

export default function RegisterPage() {
  const [datos, setDatos] = useState({ nombre: '', apellido: '', email: '', password: '' })
  const [verPassword, setVerPassword] = useState(false)
  const [aceptaBases, setAceptaBases] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const actualizar = (event) => {
    const { name, value } = event.target
    setDatos((anteriores) => ({ ...anteriores, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    const credenciales = { email: datos.email.trim(), password: datos.password }

    // 1) Crear la cuenta (sin plaza: adoptar es un paso opcional aparte)
    try {
      await registerUser({ nombre: datos.nombre.trim(), apellido: datos.apellido.trim(), ...credenciales })
    } catch (err) {
      setError(err.message) // ej.: "El correo ya está registrado", puse unos pocos en el back
      setLoading(false)
      return
    }

    // 2) Iniciar sesión y llevarlo a su panel (login() guarda la sesión y navega según el rol)
    //rara vez alguien se registrar y no usa la pagina inmediatamente.
    try {
      const data = await loginUser(credenciales)
      login(data.usuario)
    } catch {
      // La cuenta ya existe: solo falló el ingreso automático
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className={styles.pagina}>
      <h1 className={styles.titulo}>Creá tu cuenta</h1>
      <p className={styles.subtitulo}>
        Con tus datos ya podés votar y seguir las actividades. Si después querés cuidar una plaza, podés sumarte como voluntario.
      </p>

      <form className={styles.formulario} onSubmit={handleSubmit}>
        <div className={styles.campo}>
          <label htmlFor="reg-nombre">Nombre</label>
          <input id="reg-nombre" name="nombre" type="text" autoComplete="given-name" required value={datos.nombre} onChange={actualizar} />
        </div>
        <div className={styles.campo}>
          <label htmlFor="reg-apellido">Apellido</label>
          <input id="reg-apellido" name="apellido" type="text" autoComplete="family-name" required value={datos.apellido} onChange={actualizar} />
        </div>
        <div className={styles.campo}>
          <label htmlFor="reg-email">Correo electrónico</label>
          <input id="reg-email" name="email" type="email" autoComplete="email" required value={datos.email} onChange={actualizar} />
        </div>
        <div className={styles.campo}>
          <label htmlFor="reg-password">Contraseña <span className={styles.ayuda}>(mínimo 8 caracteres)</span></label>
          <div className={styles.conBoton}>
            <input id="reg-password" name="password" type={verPassword ? 'text' : 'password'} autoComplete="new-password"
              minLength={8} required value={datos.password} onChange={actualizar} />
            <button type="button" className={styles.ojo} onClick={() => setVerPassword(!verPassword)}
              aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={verPassword}>
              {verPassword ? <EyeOff size="1.25em" /> : <Eye size="1.25em" />}
            </button>
          </div>
        </div>

        <label className={styles.acepto}>
          <input type="checkbox" required checked={aceptaBases} onChange={(e) => setAceptaBases(e.target.checked)} />
          <span>Leí y acepto las <BasesLink onAceptar={() => setAceptaBases(true)} /></span>
        </label>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
        <p className={styles.pie}>¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></p>
      </form>
    </section>
  )
}