import { getApiBaseUrl } from "./Apiconfig";

export async function getMisActividades() {
  const response = await fetch(`${getApiBaseUrl()}/actividades/mis-actividades`, {
    credentials: 'include'
  });
  if (!response.ok) throw new Error('No se pudieron cargar tus actividades');
  const data = await response.json();
  return data.actividades || [];
}

export async function getActividades(mes) {
  const url = mes ? `${getApiBaseUrl()}?mes=${encodeURIComponent(mes)}` : getApiBaseUrl();
  const response = await fetch(url);
  if (!response.ok) throw new Error('Error al cargar actividades');
  return response.json();
}

//funcion de coordinador para buscar actividades anexadas a la plaza/s.
export async function getCoordActivitys() {
  const response = await fetch(`${getApiBaseUrl()}/actividades/coordinador`, {
    method: 'GET',
    headers: {'Content-Type': 'application/json' },
    credentials: 'include'
  });
  if(!response.ok){
    throw new Error('Error al buscar actividades de plazas');
  }
  return response.json();
}
//funcion para buscar las plazas adoptadas por el usuariop.
export async function getMisPlazas() {
  const response = await fetch(`${getApiBaseUrl()}/usuarios/mis-plazas`,{
    credentials: 'include'
  });
  if (!response.ok) throw new Error('Error al obtener tus plazas');
  const data = await response.json();
  return data.plazas || [];
};

export async function getActividad(id) {
  const response = await fetch(`${getApiBaseUrl()}/${id}`);
  if (!response.ok) throw new Error('Actividad no encontrada');
  return response.json();
}

// Las rutas del back: POST /actividades/actividad, PUT /actividades/:id, PATCH /actividades/:id/tareas (todas con sesión y rol coordinador)
export async function createActividad(data) {
  const response = await fetch(`${getApiBaseUrl()}/actividades/actividad`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.mensaje || 'Error al crear actividad');
  return body;
}

export async function updateActividad(id, data) {
  const response = await fetch(`${getApiBaseUrl()}/actividades/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.mensaje || 'Error al actualizar actividad');
  return body;
}

// OJO: el back todavía no tiene la ruta DELETE /actividades/:id (está comentada en actividadRoutes.js)
export async function deleteActividad(id) {
  const response = await fetch(`${getApiBaseUrl()}/actividades/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.mensaje || 'No se pudo eliminar la actividad');
  return body;
}

// Reemplaza la lista de tareas de la actividad y devuelve la actividad actualizada (con la plaza poblada).
// (El back no tiene una ruta por tarea: se manda el arreglo completo.)
export async function actualizarTareas(actividadId, tareas) {
  const response = await fetch(`${getApiBaseUrl()}/actividades/${actividadId}/tareas`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ tareas }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.mensaje || 'No se pudo guardar la tarea');
  return body;
}