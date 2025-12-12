import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ValidadorPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [qrCode, setQrCode] = useState('');
  const [validationResult, setValidationResult] = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleValidate = () => {
    // TODO: Implementar validación de QR
    setValidationResult({
      valid: true,
      message: 'Validación de QR (Próximamente)',
      participantName: 'Ejemplo'
    });
  };

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-warning">
        <div className="container-fluid">
          <span className="navbar-brand">Panel de Validador</span>
          <div className="navbar-nav ms-auto">
            <button className="btn btn-outline-dark me-2" onClick={() => navigate('/dashboard')}>
              Dashboard
            </button>
            <button className="btn btn-outline-dark" onClick={handleLogout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <div className="container mt-4">
        <h2>Validación de Entradas</h2>
        <p>Bienvenido, {user?.name}</p>

        <div className="row mt-4">
          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Escanear Código QR</h5>
                <div className="mb-3">
                  <label htmlFor="qrCode" className="form-label">
                    Código QR o Token
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="qrCode"
                    value={qrCode}
                    onChange={(e) => setQrCode(e.target.value)}
                    placeholder="Ingrese el código QR o token"
                  />
                </div>
                <button
                  className="btn btn-primary w-100"
                  onClick={handleValidate}
                  disabled={!qrCode}
                >
                  Validar Entrada
                </button>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Resultado de Validación</h5>
                {validationResult ? (
                  <div>
                    {validationResult.valid ? (
                      <div className="alert alert-success">
                        <strong>✓ Válido</strong>
                        <p className="mb-0 mt-2">
                          Participante: {validationResult.participantName}
                        </p>
                        <p className="mb-0">
                          {validationResult.message}
                        </p>
                      </div>
                    ) : (
                      <div className="alert alert-danger">
                        <strong>✗ Inválido</strong>
                        <p className="mb-0 mt-2">{validationResult.message}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-muted">
                    Escanee un código QR para validar una entrada
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <h4>Funcionalidades de Validador:</h4>
          <ul>
            <li>Validar entradas mediante código QR</li>
            <li>Registrar ingresos de participantes</li>
            <li>Ver información mínima del participante</li>
            <li>Marcar inscripciones como "ingresadas"</li>
          </ul>
          <p className="text-muted mt-2">
            <small>
              Nota: El validador solo puede realizar validaciones. No tiene acceso a otras funciones del sistema.
            </small>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ValidadorPage;

