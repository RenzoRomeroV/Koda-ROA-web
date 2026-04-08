import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Building2, 
  Smartphone, 
  Hash, 
  Lock, 
  ShieldCheck,
  Save,
  Loader2
} from 'lucide-react';
import { userService } from '../../../../infrastructure/services/user.service';
import './ProfileSettingsView.css';

const ProfileSettingsView: React.FC = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    company: '',
    ruc: '',
    phone_number: ''
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await userService.getProfile();
      setProfile({
        name: data.name || '',
        email: data.email || '',
        company: data.company || '',
        ruc: data.ruc || '',
        phone_number: data.phone_number || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage(null);
    try {
      await userService.updateProfile(profile);
      setMessage({ type: 'success', text: '¡Perfil actualizado correctamente!' });
      // Update local storage name if changed
      const user = JSON.parse(localStorage.getItem('koda_user') || '{}');
      localStorage.setItem('koda_user', JSON.stringify({ ...user, name: profile.name }));
    } catch (error: any) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Error al actualizar perfil' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' });
      return;
    }

    setSavingPassword(true);
    setMessage(null);
    try {
      await userService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      setMessage({ type: 'success', text: '¡Contraseña cambiada con éxito!' });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Error al cambiar contraseña' });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <div className="loading-state">Cargando tus datos...</div>;

  return (
    <div className="profile-settings-container">
      <header className="profile-header">
        <h1>Mi Perfil</h1>
        <p>Administra tu información personal y la seguridad de tu cuenta.</p>
      </header>

      {message && (
        <div className={`alert-box alert-${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Basic Info Card */}
      <div className="settings-card">
        <div className="card-header">
          <User size={20} color="#38bdf8" />
          <h3>Información Personal</h3>
        </div>
        <form onSubmit={handleUpdateProfile}>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label><User size={14} /> Nombre Completo</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={profile.name}
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label><Mail size={14} /> Correo Electrónico</label>
                <input 
                  type="email" 
                  className="form-input"
                  value={profile.email}
                  onChange={(e) => setProfile({...profile, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label><Building2 size={14} /> Empresa</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={profile.company}
                  onChange={(e) => setProfile({...profile, company: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label><Hash size={14} /> RUC</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={profile.ruc}
                  onChange={(e) => setProfile({...profile, ruc: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label><Smartphone size={14} /> Teléfono (No editable)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={profile.phone_number} 
                  disabled 
                />
              </div>
            </div>
          </div>
          <div className="card-footer">
            <button type="submit" className="btn-save-profile" disabled={savingProfile}>
              {savingProfile ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              {savingProfile ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>

      {/* Security Card */}
      <div className="settings-card">
        <div className="card-header">
          <ShieldCheck size={20} color="#10b981" />
          <h3>Seguridad y Contraseña</h3>
        </div>
        <form onSubmit={handleChangePassword}>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group full">
                <label><Lock size={14} /> Contraseña Actual</label>
                <input 
                  type="password" 
                  className="form-input"
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({...passwords, currentPassword: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label><Lock size={14} /> Nueva Contraseña</label>
                <input 
                  type="password" 
                  className="form-input"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label><ShieldCheck size={14} /> Confirmar Nueva Contraseña</label>
                <input 
                  type="password" 
                  className="form-input"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                  required
                />
              </div>
            </div>
          </div>
          <div className="card-footer">
            <button type="submit" className="btn-save-profile" style={{ backgroundColor: '#10b981' }} disabled={savingPassword}>
              {savingPassword ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
              {savingPassword ? 'Actualizando...' : 'Actualizar Contraseña'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettingsView;
