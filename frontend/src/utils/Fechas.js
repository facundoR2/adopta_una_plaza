export function formatearFecha(valor) {
  if (!valor) return ''
  const [anio, mes, dia] = String(valor).slice(0, 10).split('-')
  return `${dia}/${mes}/${anio}`
}

// Para marcas de tiempo completas (createdAt): se convierte a la hora local, así no se corre de día cerca de la medianoche.
export function formatearMarcaDeTiempo(valor) {
  if (!valor) return ''
  return new Date(valor).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function hoyISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}