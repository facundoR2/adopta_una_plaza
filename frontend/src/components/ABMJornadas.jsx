import { useEffect, useState } from 'react';
import '../styles/components/ABMactividades.css';
import { fetchPlazas } from '../services/plazaService.js';
import {
  actualizarJornada,
  crearJornada,
  eliminarJornada,
  obtenerJornadas
} from '../services/jornadaService.js';

const ETIQUETAS_ESTADO = {
  pendiente: 'Pendiente',
  en_curso: 'En curso',
  completada: 'Completada'
};

const FORMULARIO_VACIO = {
  codigo: '',
  fechaInicio: '',
  fechaFin: '',
  estado: 'pendiente',
  plazas: []
};

const fechaParaInput = (fecha) => (fecha ? new Date(fecha).toISOString().slice(0, 10) : '');

export default function ABMJornadas() {
  const [jornadas, setJornadas] = useState([]);
  const [plazas, setPlazas] = useState([]);
  const [jornadaEditar, setJornadaEditar] = useState(null);
  const [formData, setFormData] = useState(FORMULARIO_VACIO);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarDatos = async () => {
    setCargando(true);
    setError('');
    try {
      const [jornadasCargadas, plazasCargadas] = await Promise.all([
        obtenerJornadas(),
        fetchPlazas()
      ]);
      setJornadas(jornadasCargadas);
      setPlazas(plazasCargadas);
    } catch (loadError) {
      console.error('Error al cargar las jornadas:', loadError);
      setError(loadError.message || 'No se pudieron cargar las jornadas.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    let componenteActivo = true;
    Promise.all([obtenerJornadas(), fetchPlazas()])
      .then(([jornadasCargadas, plazasCargadas]) => {
        if (!componenteActivo) return;
        setJornadas(jornadasCargadas);
        setPlazas(plazasCargadas);
      })
      .catch((loadError) => {
        if (!componenteActivo) return;
        console.error('Error al cargar las jornadas:', loadError);
        setError(loadError.message || 'No se pudieron cargar las jornadas.');
      })
      .finally(() => {
        if (componenteActivo) setCargando(false);
      });

    return () => {
      componenteActivo = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleStartEdit = (jornada) => {
    setJornadaEditar(jornada._id);
    setFormData({
      codigo: jornada.codigo || '',
      fechaInicio: fechaParaInput(jornada.fechaInicio),
      fechaFin: fechaParaInput(jornada.fechaFin),
      estado: jornada.estado || 'pendiente',
      plazas: (jornada.plazas || []).map((plaza) => plaza._id || plaza)
    });
    setError('');
  };

  const handleCancelEdit = () => {
    setJornadaEditar(null);
    setFormData(FORMULARIO_VACIO);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (formData.fechaInicio > formData.fechaFin) {
      setError('La fecha de inicio no puede ser posterior a la fecha de fin.');
      return;
    }
    if (formData.plazas.length === 0) {
      setError('Seleccioná al menos una plaza para la jornada.');
      return;
    }

    try {
      const datosJornada = {
        ...formData,
        codigo: formData.codigo.trim()
      };
      if (jornadaEditar) {
        await actualizarJornada(jornadaEditar, datosJornada);
      } else {
        await crearJornada(datosJornada);
      }
      handleCancelEdit();
      await cargarDatos();
    } catch (saveError) {
      console.error('Error al guardar la jornada:', saveError);
      setError(saveError.message || 'No se pudo guardar la jornada.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta jornada definitivamente? Esta acción no se puede deshacer.')) {
      return;
    }
    setError('');
    try {
      await eliminarJornada(id);
      if (jornadaEditar === id) handleCancelEdit();
      await cargarDatos();
    } catch (deleteError) {
      console.error('Error al eliminar la jornada:', deleteError);
      setError(deleteError.message || 'No se pudo eliminar la jornada.');
    }
  };

  return (
    <div className="abm-container">
      <div className="abm-header">
        <h2>Gestión de Jornadas</h2>
        <p>Creá, editá y eliminá jornadas de voluntariado.</p>
      </div>

      <div className="abm-card-form">
        <h3>{jornadaEditar ? 'Editar jornada' : 'Nueva jornada'}</h3>
        <form onSubmit={handleSubmit} className="abm-form">
          <div className="form-group">
            <label htmlFor="jornada-codigo">Código</label>
            <input
              id="jornada-codigo"
              name="codigo"
              value={formData.codigo}
              onChange={handleChange}
              placeholder="Ej: Jornada primavera 2026"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="jornada-fecha-inicio">Fecha de inicio</label>
              <input
                id="jornada-fecha-inicio"
                type="date"
                name="fechaInicio"
                value={formData.fechaInicio}
                max={formData.fechaFin || undefined}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="jornada-fecha-fin">Fecha de fin</label>
              <input
                id="jornada-fecha-fin"
                type="date"
                name="fechaFin"
                value={formData.fechaFin}
                min={formData.fechaInicio || undefined}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="jornada-estado">Estado</label>
            <select id="jornada-estado" name="estado" value={formData.estado} onChange={handleChange}>
              {Object.entries(ETIQUETAS_ESTADO).map(([valor, etiqueta]) => (
                <option key={valor} value={valor}>{etiqueta}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="jornada-plazas">Plazas incluidas</label>
            <select
              id="jornada-plazas"
              name="plazas"
              multiple
              size="5"
              value={formData.plazas}
              onChange={(event) => setFormData((previous) => ({
                ...previous,
                plazas: Array.from(event.target.selectedOptions, (option) => option.value)
              }))}
            >
              {plazas.map((plaza) => (
                <option key={plaza._id} value={plaza._id}>
                  {plaza.nombre}{plaza.barrio ? ` — ${plaza.barrio}` : ''}
                </option>
              ))}
            </select>
            <small>Mantené Ctrl (Windows) o Cmd (Mac) para seleccionar varias plazas.</small>
          </div>

          {error && <p className="texto-error" role="alert">{error}</p>}

          <div className="form-actions">
            <button type="submit" className="btn-save">
              {jornadaEditar ? 'Guardar cambios' : 'Crear jornada'}
            </button>
            {jornadaEditar && (
              <button type="button" className="btn-cancel" onClick={handleCancelEdit}>
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="abm-card-table">
        <h3>Jornadas registradas</h3>
        {cargando ? (
          <p className="no-data">Cargando jornadas...</p>
        ) : jornadas.length === 0 ? (
          <p className="no-data">No hay jornadas registradas todavía.</p>
        ) : (
          <table className="abm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Período</th>
                <th>Estado</th>
                <th>Plazas</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {jornadas.map((jornada) => (
                <tr key={jornada._id}>
                  <td><strong>{jornada.codigo}</strong></td>
                  <td>{fechaParaInput(jornada.fechaInicio)} — {fechaParaInput(jornada.fechaFin)}</td>
                  <td>
                    <span className={`badge-status status-${jornada.estado}`}>
                      {ETIQUETAS_ESTADO[jornada.estado] || jornada.estado}
                    </span>
                  </td>
                  <td>{(jornada.plazas || []).map((plaza) => plaza.nombre || plaza).join(', ')}</td>
                  <td className="actions-cell">
                    <button
                      type="button"
                      className="btn-action edit"
                      onClick={() => handleStartEdit(jornada)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-action delete"
                      onClick={() => handleDelete(jornada._id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
