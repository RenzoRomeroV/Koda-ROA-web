import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ChevronRight, ArrowLeft } from 'lucide-react';
import { authService } from '../../../../infrastructure/services/auth.service';
import './RecoveryView.css';

const RecoveryView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.recoverPassword(email);
      setSubmitted(true);
    } catch (error) {
      alert('Error: No se pudo enviar el correo.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="logo-placeholder">SOLMIT</div>
            <h1>¡Correo enviado!</h1>
            <p>Hemos enviado instrucciones para restablecer tu contraseña a <strong>{email}</strong>.</p>
          </div>
          <div className="auth-footer">
            <Link to="/login" className="btn-primary">
              Volver al Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-placeholder">SOLMIT</div>
          <h1>Recuperar Contraseña</h1>
          <p>Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu acceso.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Correo electrónico</label>
            <div className="input-wrapper">
              <Mail size={20} className="input-icon" />
              <input
                type="email"
                id="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar Instrucciones'}
            <ChevronRight size={20} />
          </button>
        </form>

        <div className="auth-footer">
          <Link to="/login" className="btn-back">
            <ArrowLeft size={18} />
            Regresar al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RecoveryView;
