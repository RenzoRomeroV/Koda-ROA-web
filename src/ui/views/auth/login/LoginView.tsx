import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Lock, ChevronRight, UserPlus } from 'lucide-react';
import { authService } from '../../../../infrastructure/services/auth.service';
import './LoginView.css';

const LoginView: React.FC = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await authService.login(phone, password);
      console.log('Login success:', response);
      
      if (response.token) {
        localStorage.setItem('koda_token', response.token);
      }
      
      if (response.requiresUpdate) {
        // Redirigir a completar perfil si viene de WhatsApp sin pass/email
        navigate('/complete-profile', { state: { phone } });
      } else if (response.isExpired) {
        // Redirigir a suscripción vencida
        navigate('/expired');
      } else {
        // Ir al dashboard
        navigate('/dashboard');
      }

    } catch (error: any) {
      console.error('Login error:', error);
      alert(error.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-placeholder">SOLMIT</div>
          <h1>Bienvenido a KODA</h1>
          <p>Ingresa tus credenciales para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="phone">Celular</label>
            <div className="input-wrapper">
              <Phone size={20} className="input-icon" />
              <input
                type="tel"
                id="phone"
                placeholder="999 999 999"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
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

          <div className="forgot-link">
            <Link to="/recovery">¿Olvidaste tu contraseña?</Link>
          </div>

          <button type="submit" className="btn-primary">
            Iniciar Sesión
            <ChevronRight size={20} />
          </button>
        </form>

        <div className="auth-footer">
          <p>¿Aún no tienes cuenta?</p>
          <Link to="/register" className="btn-secondary">
            <UserPlus size={18} />
            Crear cuenta nueva
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
