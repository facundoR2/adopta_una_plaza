import { getApiBaseUrl } from './Apiconfig.js';

const baseUrl = () => `${getApiBaseUrl()}/jornadas`;

async function procesarRespuesta(response, mensajeError) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.mensaje || mensajeError);
  }
  return response.json();
}

export async function obtenerJornadas() {
  const response = await fetch(baseUrl(), { credentials: 'include' });
  return procesarRespuesta(response, 'Error al cargar las jornadas');
}

export async function crearJornada(data) {
  const response = await fetch(baseUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data)
  });
  return procesarRespuesta(response, 'Error al crear la jornada');
}

export async function actualizarJornada(id, data) {
  const response = await fetch(`${baseUrl()}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data)
  });
  return procesarRespuesta(response, 'Error al actualizar la jornada');
}

export async function eliminarJornada(id) {
  const response = await fetch(`${baseUrl()}/${id}`, {
    method: 'DELETE',
    credentials: 'include'
  });
  return procesarRespuesta(response, 'Error al eliminar la jornada');
}
