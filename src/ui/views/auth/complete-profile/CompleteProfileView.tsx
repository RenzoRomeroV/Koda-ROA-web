import React, { useState } from 'react';
import { Mail, Lock, ChevronRight, CheckCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../../../../infrastructure/services/auth.service';
import './CompleteProfileView.css';

const CompleteProfileView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const phone = location.state?.phone || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }

    try {
      const response = await authService.completeProfile(phone, email, password);
      
      if (response.token) {
        localStorage.setItem('koda_token', response.token);
      }
      
      alert('¡Perfil completado con éxito!');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error completing profile:', error);
      alert('Error al completar el perfil');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-placeholder">SOLMIT</div>
          <div className="welcome-badge">
            <CheckCircle size={16} />
            Acceso inicial verificado
          </div>
          <h1>Completa tu perfil</h1>
          <p>Para mayor seguridad, necesitamos que registres un correo electrónico y una nueva contraseña.</p>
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

          <div className="form-group">
            <label htmlFor="password">Nueva Contraseña</label>
            <div className="input-wrapper">
              <Lock size={20} className="input-icon" />
              <input
                type="password"
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmar Contraseña</label>
            <div className="input-wrapper">
              <Lock size={20} className="input-icon" />
              <input
                type="password"
                id="confirmPassword"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary">
            Finalizar Configuración
            <ChevronRight size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfileView;
