import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { getSocket } from '../services/socket.js'
import '../cards.css'
import '../styles/pages/PlazasPage.css'
import { useAuth } from '../context/AuthContext.jsx'
import { urlOptimizada } from '../services/Cloudinaryservice.js'

const MS_ENFRIAMIENTO_VOTO = 1500 // 1.5 segundos de enfriamiento entre votos.
const MS_AVISO = 3500
const MS_DESTACADO = 1200

const optimizarImagen = (url,ancho = 600) =>
  url && url.includes('/upload/')
    ? url.replace('/upload/', `/upload/f_auto,q_auto,w_${ancho}/`)
    : url


const SIN_PLAZAS = []
 
export default function PlazasPage({ plazas: plazasIniciales = SIN_PLAZAS, loading,
   error, onRetry }) {
  const navigate = useNavigate()
  const { user, loadingUser } = useAuth()
  const [plazas, setPlazas] = useState(plazasIniciales)
  const [enVivo, setEnVivo] = useState(true)
  const [aviso, setAviso] = useState('')
  const [votando, setVotando] = useState({})
  const [destacadas, setDestacadas] = useState({})
  const [imagenesRotas, setImagenesRotas] = useState({})

  const plazasRef = useRef(plazasIniciales)
  const timerAviso = useRef(null)
  const timerDestacado = useRef(null)
  const timersVoto = useRef([])
 
  
 
  useEffect(() => {
    setPlazas(plazasIniciales)
  }, [plazasIniciales])

  useEffect(() => {
    plazasRef.current = plazas
  }, [plazas])
 
  useEffect(() => {
    const socket = getSocket()
    setEnVivo(socket.connected !== false)

    const alActualizarRanking = (nuevas) => {
      const previos = new Map(plazasRef.current.map((p) => [p._id, p.votos ?? 0]))
      const subieron = {}
      nuevas.forEach((p) => {
        if (previos.has(p._id) && (p.votos ?? 0) > previos.get(p._id)) subieron[p._id] = true
      })
      setPlazas(nuevas)
      if (Object.keys(subieron).length > 0) {
        setDestacadas(subieron)
        clearTimeout(timerDestacado.current)
        timerDestacado.current = setTimeout(() => setDestacadas({}), MS_DESTACADO)
      }
    }
    const alConectar = () => setEnVivo(true)
    const alDesconectar = () => setEnVivo(false)

    socket.on('rankingActualizado', alActualizarRanking)
    socket.on('conectado', alConectar)
    socket.on('desconectado', alDesconectar)
 
    return () => {
      socket.off('rankingActualizado', alActualizarRanking)
      socket.off('connectado', alConectar)
      socket.off('desconectado', alDesconectar)
      clearTimeout(timerAviso.current)
      clearTimeout(timerDestacado.current)
      timersVoto.current.forEach(clearTimeout)
    }
  }, [])

  const mostrarAviso = (texto) => {
    setAviso(texto)
    clearTimeout(timerAviso.current)
    timerAviso.current = setTimeout(() => setAviso(''), MS_AVISO)
  }

  const handleVotar = (plaza) => {
    if (loadingUser) return
    if (!user) {
      navigate('/votar/requiere-registro') //para que al votar, le pida cuenta y lo mande a la pagina entre-medio
    }
    if(!enVivo) {
      mostrarAviso('Sin conexión en vivo. tu voto no se envió, Probá de nuevo en unos segundos. ')
      return
    }
    if (votando[plaza._id]) return

    getSocket().emit('votarPlaza', plaza._id)
    setVotando((v) => ({ ...v, [plaza._id]: true }))
    const t = setTimeout(() => {
      setVotando((v) => {
      const copia = { ...v }
      delete copia[plaza._id]
      return copia
    })
  }, MS_ENFRIAMIENTO_VOTO)
  timersVoto.current.push(t)
  mostrarAviso(`Voto enviado a ${plaza.nombre}. Gracias por participar!`)
}

  const ordenadas = useMemo(
    () => [...plazas].sort((a, b) => (b.votos ?? 0) - (a.votos ?? 0)),
    [plazas]
  )
  const maxVotos = ordenadas.length > 0 ? ordenadas[0].votos ?? 0 : 0

  const posicionDe = (votos) => ordenadas.findIndex((p) => (p.votos ?? 0) === votos) + 1 //empates,comparten puesto.

  return (
    
    <div className="plazas-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Plazas asociadas</p>
          <h1>Ranking de plazas</h1>
          <p className="subtitle">Votá tu favorita o tocá una plaza para ver su detalle.</p>
          <p className={`estado-vivo ${enVivo ? 'on' : 'off'}`} role="status">
            <span className="estado-vivo-punto" aria-hidden="true" />
            {enVivo ? 'Ranking en vivo' : 'Reconectando…'}
          </p>
        </div>
      </header>
 
      <section className="plazas-grid" aria-busy={loading ? 'true' : 'false'}>
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="plaza-card plaza-skeleton" aria-hidden="true">
              <div className="plaza-card-image" />
              <div className="plaza-card-body">
                <span className="sk-linea sk-corta" />
                <span className="sk-linea" />
              </div>
            </div>
          ))}
 
        {error && (
          <div className="status-text status-error" role="alert">
            <p>{error}</p>
            {onRetry && (
              <button className="btn-secondary" type="button" onClick={onRetry}>
                Reintentar
              </button>
            )}
          </div>
        )}
 
        {!loading && !error && ordenadas.length === 0 && (
          <div className="status-text">
            <p>Todavía no hay plazas cargadas.</p>
            <p>Cuando se sumen, vas a poder votarlas desde acá.</p>
          </div>
        )}
 
        {ordenadas.map((plaza) => {
          const votos = plaza.votos ?? 0
          const pos = posicionDe(votos)
          const porcentaje = maxVotos > 0 ? Math.round((votos / maxVotos) * 100) : 0
          const clave = plaza._id || plaza.uId
 
          return (
            <article
              key={clave}
              className={`plaza-card${destacadas[plaza._id] ? ' votos-subieron' : ''}`}
            >
              {/* Zona cliquiable principal) */}
              <button
                type="button"
                className="plaza-card-main"
                onClick={() => navigate(`/plazas/${plaza.uId ?? plaza._id}`)}
                aria-label={`Ver detalle de ${plaza.nombre}, ${plaza.barrio}`}
              >
                <div className="plaza-card-image">
                  {plaza.imagen ? (
                    <img src={optimizarImagen(plaza.imagen)} alt="" loading="lazy" />
                  ) : (
                    <span className="plaza-sin-foto" aria-hidden="true"><Icon name={"tree"} /></span>
                  )}
                  {votos > 0 && (
                    <span className={`plaza-rank rank-${pos <= 3 ? pos : 'n'}`}>#{pos}</span>
                  )}
                  <h2 className="plaza-image-title">{plaza.nombre}</h2>
                </div>
 
                <div className="plaza-card-body">
                  <p>{plaza.barrio}</p>
                  <span className="plaza-id">Plaza {plaza.uId}</span>
                </div>
              </button>
 
              <div className="plaza-card-footer">
                <div className="plaza-votos">
                  <span className="plaza-votos-num">{votos} {votos === 1 ? 'voto' : 'votos'}</span>
                  <span className="plaza-barra" aria-hidden="true">
                    <span style={{ width: `${porcentaje}%` }} />
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-votar"
                  onClick={() => handleVotar(plaza)}
                  disabled={!!votando[plaza._id]}
                  aria-label={`Votar por ${plaza.nombre}`}
                >
                  {votando[plaza._id] ? <><Icon name="check" /> Enviado</> : <> <Icon name="vote" /> Votar</>}
                </button>
              </div>
            </article>
          )
        })}
      </section>
 
      {/* Mensajes breves de confirmación; lo leen también los lectores de pantalla */}
      <div className={`plazas-aviso${aviso ? ' visible' : ''}`} role="status" aria-live="polite">
        {aviso}
      </div>
 
    </div>
  )
}