import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Building2, Phone, Mail, Lock, ChevronRight, LogIn } from 'lucide-react';
import './RegisterView.css';

const RegisterView: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    ruc: '',
    company: '',
    phoneNumber: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Register attempt:', formData);
  };

  return (
    <div className="auth-container">
      <div className="auth-card wide">
        <div className="auth-header">
          <div className="logo-placeholder">SOLMIT</div>
          <h1>Crea tu cuenta</h1>
          <p>Únete a KODA para empezar a rastrear oportunidades</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form grid-form">
          <div className="form-group">
            <label htmlFor="firstName">Nombre</label>
            <div className="input-wrapper">
              <User size={18} className="input-icon" />
              <input type="text" id="firstName" placeholder="Juan" onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Apellidos</label>
            <div className="input-wrapper">
              <User size={18} className="input-icon" />
              <input type="text" id="lastName" placeholder="Pérez" onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="ruc">RUC</label>
            <div className="input-wrapper">
              <Building2 size={18} className="input-icon" />
              <input type="text" id="ruc" placeholder="10..." onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="company">Empresa</label>
            <div className="input-wrapper">
              <Building2 size={18} className="input-icon" />
              <input type="text" id="company" placeholder="Empresa S.A.C" onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">Teléfono</label>
            <div className="input-wrapper">
              <Phone size={18} className="input-icon" />
              <input type="tel" id="phoneNumber" placeholder="999888777" onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group full-width">
            <label htmlFor="email">Correo electrónico</label>
            <div className="input-wrapper">
              <Mail size={18} className="input-icon" />
              <input type="email" id="email" placeholder="juan@ejemplo.com" onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" />
              <input type="password" id="password" placeholder="••••••••" onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Repetir Contraseña</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" />
              <input type="password" id="confirmPassword" placeholder="••••••••" onChange={handleChange} required />
            </div>
          </div>

          <button type="submit" className="btn-primary full-width">
            Registrarse ahora
            <ChevronRight size={20} />
          </button>
        </form>

        <div className="auth-footer">
          <p>¿Ya tienes una cuenta?</p>
          <Link to="/login" className="btn-secondary">
            <LogIn size={18} />
            Inicia sesión aquí
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterView;
