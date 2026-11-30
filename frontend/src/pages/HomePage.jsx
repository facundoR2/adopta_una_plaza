import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, rutaPorRol } from '../context/AuthContext.jsx'
import { Trophy, UserGroup, UsersCollaboration, Leaf, Award, HeartHandshake, Users, TreePine, Ruler } from 'lucide-react'
import Contador from '../components/Contador.jsx'
import { urlOptimizada } from '../services/Cloudinaryservice.js'
import extras from '../styles/pages/HomeExtras.module.css'
import '../styles/pages/HomePage.css'
import '../styles/pages/home-mejoras.css'
 
//si el imagen hero esta vacio, se ve como siempre, luego de que le pegue una imagen, deberia verse en blanco con la imagen de fondo.
const IMAGEN_HERO = ''

const ESTADISTICAS = [
  { icono: Users, cantidad: 1250, etiqueta: 'Usuarios activos', conMas: true },
  { icono: TreePine, cantidad: 38, etiqueta: 'Plazas mejoradas' },
  { icono: Ruler, cantidad: 12400, etiqueta: 'Metros cuadrados reformados', conMas: true },
]

export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const onGoToPlazas = () => navigate('/plazas')
  const onGoToRegister = () => navigate('/registro')
  const onGoToLogin = () => navigate('/login')
  const onGoToDashboard = () => navigate(rutaPorRol(user?.rol))

  const logueado = Boolean(user)
 
  // Cada paso lleva a la acción que corresponde según el usuario tenga sesión o no.
  const pasos = [
    {
      icono:<Trophy className='step-icon-svg'></Trophy>,
      titulo: 'Explorá y votá en el ranking de Plazas',
      texto:
        'Conocé las plazas de la ciudad que necesitan mantenimiento y votalas en tiempo real para mejorar su estado.',
      cta: { texto: 'Ver el ranking', onClick: onGoToPlazas }
    },
    {
      icono: <UserGroup className='step-icon-svg'></UserGroup>,
      titulo: 'Formá un grupo de voluntarios',
      texto:
        'Registrate con tus vecinos para organizar cuadrillas de trabajo y adoptar el espacio verde de tu barrio.',
      cta: logueado ? null : { texto: 'Crear mi cuenta', onClick: onGoToRegister }
    },
    {
      icono: <UsersCollaboration className='step-icon-svg'></UsersCollaboration>,
      titulo: 'Participá en las jornadas de mantenimiento',
      texto:
        'Consultá el calendario de actividades, completá las listas de tareas y subí los avances con fotos.',
      cta: logueado
        ? { texto: 'Ir a mi panel', onClick: onGoToDashboard }
        : { texto: 'Ingresar', onClick: onGoToLogin }
    }
  ]

  const beneficios = [
    {
      icon: <Leaf size="1em" />,
      titulo: 'Impacto real en tu barrio',
      texto: 'Mejorá la calidad de los espacios verdes donde juegan tus hijos y se encuentra la comunidad.'
    },
    {
      icon: <Award size="1em" />,
      titulo: 'Reconocimiento municipal',
      texto: 'Obtené insignias y certificaciones por tu compromiso como vecino referente y líder barrial.'
    },
    {
      icon: <HeartHandshake size="1em" />,
      titulo: 'Comunidad conectada',
      texto: 'Organizá cuadrillas de trabajo, coordiná fechas de forestación y compartí los logros con fotos.'
    }
  ]
 
  return (
    <div className="home-page">
 
      <div className="page-container">
        <section
          className={`card-section hero-section ${IMAGEN_HERO ? extras.heroConImagen : ''}`}
          // isolation: isolate => la capa de fondo (z-index: -1) queda DETRÁS del texto pero ENCIMA del fondo de la tarjeta
          style={IMAGEN_HERO ? { position: 'relative', isolation: 'isolate', overflow: 'hidden' } : undefined}
          aria-labelledby="home-titulo"
        >
          {IMAGEN_HERO && (
            <div
              className={extras.fondoHero}
              aria-hidden="true"
              style={{ backgroundImage: `linear-gradient(to bottom, rgb(0 0 0 / .25), rgb(0 0 0 / .65)), url("${urlOptimizada(IMAGEN_HERO, 1600)}")` }}
            />
          )}
          <p className="eyebrow">Programa municipal · Río Grande</p>
          <h1 id="home-titulo">Adoptá una Plaza</h1>
          <p className="hero-subtitle">
            Sumate a transformar los espacios verdes de Río Grande junto a tus vecinos.
          </p>
          {/* acciones para el dropdown cuando clickeas */}
          <div className="home-actions">
            {logueado ? (
              <>
                <button className="btn-primary" type="button" onClick={onGoToDashboard}>
                  Ir a mi panel
                </button>
                <button className="btn-secondary" type="button" onClick={onGoToPlazas}>
                  Ver plazas
                </button>
              </>
            ) : (
              <>
                <button className="btn-primary" type="button" onClick={onGoToPlazas}>
                  Ver plazas y votar
                </button>
                <button className="btn-secondary" type="button" onClick={onGoToRegister}>
                  Crear mi cuenta
                </button>
              </>
            )}
          </div>

        </section>
 
        {/* ----------seccion de  Cómo participar ---------- */}
        <section className="card-section" aria-labelledby="home-como">
          <h2 id="home-como" className="section-title">¿Cómo participar?</h2>
 
          <ol className="steps-wrapper">
            {pasos.map((paso, i) => (
              <li key={paso.titulo} className="step-item">
                <div className="step-content">
                  <span className="step-badge">Paso {i + 1}</span>
                  <div className='step-icon'>{paso.icono}</div>
                  <h3 className="step-title">{paso.titulo}</h3>
                  <p className="step-description">{paso.texto}</p>
                  {paso.cta && (
                    <button className="step-cta" type="button" onClick={paso.cta.onClick}>
                      {paso.cta.texto} <span aria-hidden="true">→</span>
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Estadísticas ---------- */}
        <section className="card-section" aria-labelledby="home-impacto">
          <h2 id="home-impacto" className="section-title">Nuestro impacto</h2>
          <ul className={extras.estadisticas}>
            {ESTADISTICAS.map(({ icono: Icono, cantidad, etiqueta, conMas }) => (
              <li key={etiqueta} className={extras.estadistica}>
                <span className={extras.icono}><Icono size="1em" aria-hidden="true" /></span>
                <strong className={extras.numero}>{conMas && '+'}<Contador hasta={cantidad} /></strong>
                <span className={extras.etiqueta}>{etiqueta}</span>
              </li>
            ))}
          </ul>
        </section>
 
        {/* ---------- Cierre: solo para visitantes sin cuenta ---------- */}
        {!logueado && (
          <section className="card-section home-cierre" aria-labelledby="home-cierre-titulo">
            <h2 id="home-cierre-titulo" className="section-title">¿Listo para sumarte?</h2>
            <p>Creá tu cuenta y empezá a participar en la plaza de tu barrio.</p>
            <button className="btn-primary" type="button" onClick={onGoToRegister}>
              Crear mi cuenta
            </button>
          </section>
        )}

       <section id="beneficios" style={{ scrollMarginTop: '5rem' }} className="card-section" aria-labelledby="home-beneficios">
          <h2 id="home-beneficios" className="section-title">¿Por qué sumarte?</h2>
          <div className="benefits-grid">
            {beneficios.map((b) => (
              <div key={b.titulo} className="benefit-card">
                <span className="benefit-icon" aria-hidden="true">{b.icon}</span>
                <h3 className="benefit-title">{b.titulo}</h3>
                <p className="benefit-text">{b.texto}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}