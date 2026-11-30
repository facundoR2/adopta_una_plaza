import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import Icon from '../components/Icon.jsx'
import BasesLink from '../components/BasesLink.jsx'
import { useAuth, rutaPorRol } from '../context/AuthContext.jsx'
import { fetchTodasLasPlazas } from '../services/plazaService.js'
import { getMisPlazas } from '../services/actividadService.js'
import { adoptarPlaza } from '../services/adopcionService.js'
import { urlOptimizada } from '../services/Cloudinaryservice.js'
import styles from '../styles/pages/AdoptarPlazaPage.module.css'

const TIPOS = [
  { valor: 'voluntario', titulo: 'Como voluntario', texto: 'Participás solo, a tu ritmo, en las jornadas de la plaza.' },
  { valor: 'grupo', titulo: 'Como representante de un grupo', texto: 'Venís en nombre de un grupo de vecinos que va a cuidar la plaza juntos.' },
]

// El enlace "Adoptar" de otras pantallas puede traer la plaza ya elegida: /adoptar-plaza?plaza=<id>
export default function AdoptarPlazaPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [plazas, setPlazas] = useState(null) // null = cargando
  const [propias, setPropias] = useState([]) // plazas donde ya participa (no se pueden elegir de nuevo)
  const [errorCarga, setErrorCarga] = useState('')
  const [seleccion, setSeleccion] = useState(params.get('plaza') ?? '')
  const [tipo, setTipo] = useState('voluntario')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [adoptada, setAdoptada] = useState(null) // la plaza recién adoptada: muestra la pantalla de éxito

  useEffect(() => {
    let cancelado = false
    Promise.all([fetchTodasLasPlazas(), getMisPlazas()])
      .then(([todas, mias]) => {
        if (cancelado) return
        setPlazas([...todas].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')))
        setPropias(mias)
      })
      .catch((err) => { if (!cancelado) setErrorCarga(err.message) })
    return () => { cancelado = true }
  }, [])

  const idsPropios = new Set(propias.map((p) => String(p._id)))
  // Si la plaza que venía elegida en el enlace ya es suya, no queda seleccionada
  const seleccionValida = seleccion && !idsPropios.has(seleccion) ? seleccion : ''

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setEnviando(true)
    try {
      await adoptarPlaza({ plazaId: seleccionValida, esGrupo: tipo === 'grupo' })
      const plaza = plazas.find((p) => String(p._id) === seleccionValida)
      setPropias((anteriores) => [...anteriores, plaza])
      setAdoptada(plaza)
    } catch (err) {
      setError(err.message) // ej.: "Ya participás en esta plaza"
    } finally {
      setEnviando(false)
    }
  }

  const adoptarOtra = () => {
    setAdoptada(null)
    setSeleccion('')
    setTipo('voluntario')
  }

  if (adoptada) {
    return (
      <section className={styles.pagina}>
        <span className={styles.iconoExito}><Check aria-hidden="true" /></span>
        <h1 className={styles.titulo}>¡Listo! Ya cuidás {adoptada.nombre}</h1>
        <p className={styles.lead}>Desde tu panel vas a ver las jornadas de la plaza y vas a poder subir avances.</p>
        <div className={styles.acciones}>
          <button className="btn-primary" type="button" onClick={() => navigate(rutaPorRol(user.rol))}>Ir a mi panel</button>
          <button className="btn-secondary" type="button" onClick={adoptarOtra}>Adoptar otra plaza</button>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.pagina}>
      <h1 className={styles.titulo}>Adoptar una plaza</h1>
      <p className={styles.lead}>Elegí la plaza que querés cuidar y cómo vas a participar. Podés sumarte a más de una.</p>

      <form className={styles.formulario} onSubmit={handleSubmit}>
        <fieldset className={styles.grupo}>
          <legend>1. ¿Qué plaza querés cuidar?</legend>

          {plazas === null && !errorCarga && <p role="status">Cargando plazas…</p>}
          {errorCarga && <p className={styles.error} role="alert">{errorCarga}</p>}

          <div className={styles.opciones}>
            {plazas?.map((plaza) => {
              const yaParticipa = idsPropios.has(String(plaza._id))
              return (
                <label key={plaza._id} className={styles.opcion}>
                  <input
                    type="radio"
                    name="plaza"
                    value={plaza._id}
                    checked={seleccionValida === String(plaza._id)}
                    disabled={yaParticipa}
                    onChange={() => setSeleccion(String(plaza._id))}
                    required
                  />
                  <span className={styles.miniatura}>
                    {plaza.imagen ? <img src={urlOptimizada(plaza.imagen, 120)} alt="" loading="lazy" /> : <Icon name="tree" />}
                  </span>
                  <span className={styles.texto}>
                    <strong>{plaza.nombre}</strong>
                    <small>{plaza.barrio}{yaParticipa ? ' · Ya participás' : ''}</small>
                  </span>
                  <Check className={styles.tilde} aria-hidden="true" />
                </label>
              )
            })}
          </div>
        </fieldset>

        <fieldset className={styles.grupo}>
          <legend>2. ¿Cómo vas a participar?</legend>
          <div className={styles.opciones}>
            {TIPOS.map((t) => (
              <label key={t.valor} className={styles.opcion}>
                <input type="radio" name="tipo" value={t.valor} checked={tipo === t.valor} onChange={() => setTipo(t.valor)} />
                <span className={styles.texto}>
                  <strong>{t.titulo}</strong>
                  <small>{t.texto}</small>
                </span>
                <Check className={styles.tilde} aria-hidden="true" />
              </label>
            ))}
          </div>
        </fieldset>

        <p className={styles.nota}>
          Al adoptar una plaza aceptás las obligaciones de las{' '}
          <BasesLink />.
        </p>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <div className={styles.acciones}>
          <button className="btn-primary" type="submit" disabled={enviando || !seleccionValida}>
            {enviando ? 'Adoptando…' : 'Adoptar esta plaza'}
          </button>
          <button className="btn-secondary" type="button" onClick={() => navigate(-1)}>Cancelar</button>
        </div>
      </form>
    </section>
  )
}