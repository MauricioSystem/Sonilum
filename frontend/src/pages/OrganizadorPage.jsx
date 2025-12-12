import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';
import api from '../services/api';

const OrganizadorPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Estados para modales
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Estados para formularios
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    latitude: '',
    longitude: '',
    poster: '',
    maxCapacity: 100,
    price: 0
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventService.getMyEvents();
      if (response.success) {
        setEvents(response.data);
        setError('');
      }
    } catch (error) {
      setError('Error al cargar eventos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Abrir modal de crear
  const openCreateModal = () => {
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      latitude: '',
      longitude: '',
      poster: '',
      maxCapacity: 100,
      price: 0
    });
    setError('');
    setSuccess('');
    setShowCreateModal(true);
  };

  // Abrir modal de editar
  const openEditModal = (event) => {
    setSelectedEvent(event);
    const eventDate = new Date(event.date);
    setFormData({
      title: event.title,
      description: event.description,
      date: eventDate.toISOString().split('T')[0],
      time: eventDate.toTimeString().split(' ')[0].substring(0, 5),
      location: event.location,
      latitude: event.latitude || '',
      longitude: event.longitude || '',
      poster: event.poster || '',
      maxCapacity: event.maxCapacity,
      price: event.price
    });
    setError('');
    setSuccess('');
    setShowEditModal(true);
  };

  // Abrir modal de eliminar
  const openDeleteModal = (event) => {
    setSelectedEvent(event);
    setError('');
    setShowDeleteModal(true);
  };

  // Crear evento
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const dateTime = new Date(`${formData.date}T${formData.time}`);
      const eventData = {
        title: formData.title,
        description: formData.description,
        date: dateTime.toISOString(),
        location: formData.location,
        latitude: formData.latitude || null,
        longitude: formData.longitude || null,
        poster: formData.poster || null,
        maxCapacity: parseInt(formData.maxCapacity),
        price: parseFloat(formData.price)
      };

      const response = await eventService.createEvent(eventData);
      if (response.success) {
        setSuccess('Evento creado exitosamente');
        setShowCreateModal(false);
        fetchEvents();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error al crear evento');
    }
  };

  // Editar evento
  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const dateTime = new Date(`${formData.date}T${formData.time}`);
      const eventData = {
        title: formData.title,
        description: formData.description,
        date: dateTime.toISOString(),
        location: formData.location,
        latitude: formData.latitude || null,
        longitude: formData.longitude || null,
        poster: formData.poster || null,
        maxCapacity: parseInt(formData.maxCapacity),
        price: parseFloat(formData.price)
      };

      const response = await eventService.updateEvent(selectedEvent.id, eventData);
      if (response.success) {
        setSuccess('Evento actualizado exitosamente');
        setShowEditModal(false);
        fetchEvents();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error al actualizar evento');
    }
  };

  // Eliminar evento
  const handleDelete = async () => {
    try {
      setError('');
      const response = await eventService.deleteEvent(selectedEvent.id);
      if (response.success) {
        setSuccess('Evento eliminado exitosamente');
        setShowDeleteModal(false);
        fetchEvents();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error al eliminar evento');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-success">
        <div className="container-fluid">
          <span className="navbar-brand">Panel de Organizador</span>
          <div className="navbar-nav ms-auto">
            <button className="btn btn-outline-light me-2" onClick={() => navigate('/dashboard')}>
              Dashboard
            </button>
            <button className="btn btn-outline-light" onClick={handleLogout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <div className="container mt-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2>Mis Eventos</h2>
            <p className="text-muted mb-0">Bienvenido, {user?.name}</p>
          </div>
          <button className="btn btn-primary" onClick={openCreateModal}>
            <i className="bi bi-plus-circle"></i> Crear Evento
          </button>
        </div>

        {error && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            {error}
            <button type="button" className="btn-close" onClick={() => setError('')}></button>
          </div>
        )}

        {success && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            {success}
            <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
          </div>
        )}

        {loading ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
          </div>
        ) : (
          <div className="row">
            {events.length === 0 ? (
              <div className="col-12">
                <div className="alert alert-info">No tienes eventos creados. ¡Crea tu primer evento!</div>
              </div>
            ) : (
              events.map((event) => (
                <div key={event.id} className="col-md-6 col-lg-4 mb-4">
                  <div className="card h-100">
                    {event.poster && (
                      <img src={event.poster} className="card-img-top" alt={event.title} style={{ height: '200px', objectFit: 'cover' }} />
                    )}
                    <div className="card-body">
                      <h5 className="card-title">{event.title}</h5>
                      <p className="card-text text-muted small">{formatDate(event.date)}</p>
                      <p className="card-text">{event.description.substring(0, 100)}...</p>
                      <div className="mb-2">
                        <span className="badge bg-primary me-1">Capacidad: {event.inscripcionesCount || 0}/{event.maxCapacity}</span>
                        <span className="badge bg-success">${event.price}</span>
                      </div>
                      <div className="btn-group w-100" role="group">
                        <button
                          className="btn btn-sm btn-warning"
                          onClick={() => openEditModal(event)}
                          title="Editar"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => openDeleteModal(event)}
                          title="Eliminar"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal Crear Evento */}
      <div className={`modal fade ${showCreateModal ? 'show' : ''}`} style={{ display: showCreateModal ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Crear Evento</h5>
              <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)}></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {error && <div className="alert alert-danger">{error}</div>}
                <div className="row">
                  <div className="col-md-12 mb-3">
                    <label className="form-label">Título del Evento</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-12 mb-3">
                    <label className="form-label">Descripción</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                    ></textarea>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Fecha</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Hora</label>
                    <input
                      type="time"
                      className="form-control"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-12 mb-3">
                    <label className="form-label">Ubicación</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Latitud (GPS - Opcional)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Longitud (GPS - Opcional)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    />
                  </div>
                  <div className="col-md-12 mb-3">
                    <label className="form-label">URL del Afiche (Opcional)</label>
                    <input
                      type="url"
                      className="form-control"
                      value={formData.poster}
                      onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                      placeholder="https://ejemplo.com/imagen.jpg"
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Capacidad Máxima</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.maxCapacity}
                      onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                      min="1"
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Precio</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      min="0"
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">Crear Evento</button>
              </div>
            </form>
          </div>
        </div>
      </div>
      {showCreateModal && <div className="modal-backdrop fade show"></div>}

      {/* Modal Editar Evento */}
      <div className={`modal fade ${showEditModal ? 'show' : ''}`} style={{ display: showEditModal ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Editar Evento</h5>
              <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
            </div>
            <form onSubmit={handleEdit}>
              <div className="modal-body">
                {error && <div className="alert alert-danger">{error}</div>}
                <div className="row">
                  <div className="col-md-12 mb-3">
                    <label className="form-label">Título del Evento</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-12 mb-3">
                    <label className="form-label">Descripción</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                    ></textarea>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Fecha</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Hora</label>
                    <input
                      type="time"
                      className="form-control"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-12 mb-3">
                    <label className="form-label">Ubicación</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Latitud (GPS - Opcional)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Longitud (GPS - Opcional)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    />
                  </div>
                  <div className="col-md-12 mb-3">
                    <label className="form-label">URL del Afiche (Opcional)</label>
                    <input
                      type="url"
                      className="form-control"
                      value={formData.poster}
                      onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                      placeholder="https://ejemplo.com/imagen.jpg"
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Capacidad Máxima</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.maxCapacity}
                      onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                      min="1"
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Precio</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      min="0"
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      </div>
      {showEditModal && <div className="modal-backdrop fade show"></div>}

      {/* Modal Eliminar Evento */}
      <div className={`modal fade ${showDeleteModal ? 'show' : ''}`} style={{ display: showDeleteModal ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Eliminar Evento</h5>
              <button type="button" className="btn-close" onClick={() => setShowDeleteModal(false)}></button>
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-danger">{error}</div>}
              <p>¿Estás seguro de que deseas eliminar el evento <strong>{selectedEvent?.title}</strong>?</p>
              <p className="text-danger">Esta acción no se puede deshacer.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                Cancelar
              </button>
              <button type="button" className="btn btn-danger" onClick={handleDelete}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
      {showDeleteModal && <div className="modal-backdrop fade show"></div>}
    </div>
  );
};

export default OrganizadorPage;
