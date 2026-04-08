import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Gavel, 
  CreditCard,
  AlertCircle,
  ExternalLink,
  Building2
} from 'lucide-react';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import './DashboardLayout.css';

const DashboardLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [subStatus, setSubStatus] = useState<{isExpired: boolean, daysLeft: number} | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const userStr = localStorage.getItem('koda_user');
  const user = userStr ? JSON.parse(userStr) : { name: 'Usuario' };

  useEffect(() => {
    // Basic calculation for the banner
    const endsAt = user.subscription_ends_at ? new Date(user.subscription_ends_at) : null;
    if (endsAt) {
      const now = new Date();
      const diffTime = endsAt.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setSubStatus({
        isExpired: diffDays <= 0,
        daysLeft: diffDays
      });
    }
  }, [user.subscription_ends_at]);

  const menuItems = [
    { name: 'Inicio', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'Oportunidades', icon: <Gavel size={20} />, path: '/dashboard/opportunities' },
    { name: 'Mis Búsquedas', icon: <Search size={20} />, path: '/dashboard/searches' },
    { name: 'Mi Empresa', icon: <Building2 size={20} />, path: '/dashboard/company' },
    { name: 'Suscripción', icon: <CreditCard size={20} />, path: '/dashboard/subscription' },
    { name: 'Mi Perfil', icon: <User size={20} />, path: '/dashboard/profile' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('koda_token');
    localStorage.removeItem('koda_user');
    navigate('/login');
  };

  return (
    <div className="dashboard-wrapper">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">KODA</div>
          <button className="mobile-close" onClick={() => setIsMobileMenuOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn-logout">
            <LogOut size={20} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-viewport">
        {/* Subscription Banner */}
        {subStatus && (subStatus.isExpired || subStatus.daysLeft <= 3) && (
          <div className={`sub-banner ${subStatus.isExpired ? 'danger' : 'warning'}`}>
            <AlertCircle size={16} />
            <span>
              {subStatus.isExpired 
                ? 'Tu suscripción ha expirado.' 
                : `Tu suscripción vence en ${subStatus.daysLeft} ${subStatus.daysLeft === 1 ? 'día' : 'días'}.`}
            </span>
            <a href="https://wa.me/51910023405" target="_blank" rel="noopener noreferrer">
              Renovar ahora <ExternalLink size={14} style={{ display: 'inline', marginLeft: '4px' }} />
            </a>
          </div>
        )}

        <header className="main-header">
          <div className="header-left">
            <button className="mobile-toggle" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>
            <h1 className="page-title">
              {menuItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}
            </h1>
          </div>

          <div className="header-right">
            <button className="icon-badge">
              <Bell size={20} />
              <span className="badge-dot" />
            </button>
            <div className="user-profile">
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-role">{subStatus?.isExpired ? 'Expirado' : 'Premium'}</span>
              </div>
              <div className="user-avatar">
                {user.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default DashboardLayout;
