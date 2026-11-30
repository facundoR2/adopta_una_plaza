import { getApiBaseUrl } from './Apiconfig'

// POST /usuarios/adopcion (ruta con sesión). esGrupo = true: participa como representante de un grupo de vecinos.
export async function adoptarPlaza({ plazaId, esGrupo }) {
  const response = await fetch(`${getApiBaseUrl()}/usuarios/adopcion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ plazaId, esGrupo })
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.mensaje || 'No se pudo completar la adopción')
  return data
}