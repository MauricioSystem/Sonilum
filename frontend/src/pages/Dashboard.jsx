import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Si es participante, redirigir a perfil
  if (user?.role === 'participante') {
    return <Navigate to="/profile" replace />;
  }

  const getRoleName = (role) => {
    const roles = {
      participante: 'Participante',
      organizador: 'Organizador',
      administrador: 'Administrador',
      validador: 'Validador'
    };
    return roles[role] || role;
  };

  const getDashboardLink = () => {
    switch (user?.role) {
      case 'administrador':
        return '/admin';
      case 'organizador':
        return '/organizador';
      case 'validador':
        return '/validador';
      default:
        return null;
    }
  };

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <span className="navbar-brand">Sistema de Eventos</span>
          <div className="navbar-nav ms-auto">
            <button className="btn btn-outline-light" onClick={handleLogout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <div className="container mt-5">
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-body">
                <h2 className="card-title">Dashboard</h2>
                <p className="card-text">
                  <strong>Bienvenido:</strong> {user?.name}
                </p>
                <p className="card-text">
                  <strong>Email:</strong> {user?.email}
                </p>
                <p className="card-text">
                  <strong>Rol:</strong> {getRoleName(user?.role)}
                </p>

                {getDashboardLink() && (
                  <div className="mt-4">
                    <a
                      href={getDashboardLink()}
                      className="btn btn-primary"
                    >
                      Ir a Panel de {getRoleName(user?.role)}
                    </a>
                  </div>
                )}

                {user?.role === 'participante' && (
                  <div className="mt-4">
                    <p>Como participante puedes:</p>
                    <ul>
                      <li>Ver eventos disponibles</li>
                      <li>Inscribirte en eventos</li>
                      <li>Ver tus códigos QR de inscripción</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

