import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  History,
  TrendingUp,
  Clock,
  ArrowRight
} from 'lucide-react';
import { authService } from '../../../../infrastructure/services/auth.service';
import './SubscriptionView.css';

interface Payment {
  id: string;
  amount: number;
  days_added: number;
  payment_date: string;
  registered_by: string;
}

interface SubscriptionStatus {
  endsAt: string | null;
  daysLeft: number;
  isActive: boolean;
}

const SubscriptionView: React.FC = () => {
  const [history, setHistory] = useState<Payment[]>([]);
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);

    return () => {
      controller.abort();
    };
  }, []);

  const fetchData = async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      const data = await authService.getPaymentHistory(signal);
      setHistory(data.history || []);
      setStatus(data.status || null);
    } catch (error: any) {
      if (error.name === 'CanceledError' || error.name === 'AbortError') return;
      console.error('Error fetching subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-state">Cargando información de tu cuenta...</div>;

  return (
    <div className="subscription-container animate-in">
      <header className="view-header">
        <h1>Mi Suscripción</h1>
        <p>Gestiona tu plan y revisa tu historial de pagos en KODA.</p>
      </header>

      <div className="subscription-grid">
        {/* Main Status Card */}
        <div className={`status-card ${status?.isActive ? 'active' : 'expired'}`}>
          <div className="status-badge">
            {status?.isActive ? <CheckCircle2 size={16}/> : <AlertCircle size={16}/>}
            {status?.isActive ? 'Plan Activo' : 'Suscripción Expirada'}
          </div>
          
          <div className="days-counter">
            <span className="count">{status?.daysLeft || 0}</span>
            <span className="lbl">Días restantes</span>
          </div>

          <div className="expiry-details">
            <div className="detail-item">
              <Calendar size={18} />
              <span>Vence el: <strong>{status?.endsAt ? new Date(status.endsAt).toLocaleDateString() : 'N/A'}</strong></span>
            </div>
            <div className="detail-item">
              <TrendingUp size={18} />
              <span>Plan full acceso a todas las plataformas</span>
            </div>
          </div>

          {!status?.isActive && (
            <button className="btn-renew">
              Renovar ahora <ArrowRight size={18} />
            </button>
          )}
        </div>

        {/* Quick Stats */}
        <div className="stats-row">
          <div className="stat-box">
            <CreditCard className="stat-icon" />
            <div className="stat-info">
              <span className="stat-val">{history.length}</span>
              <span className="stat-lbl">Pagos registrados</span>
            </div>
          </div>
          <div className="stat-box">
            <Clock className="stat-icon" />
            <div className="stat-info">
              <span className="stat-val">Último pago</span>
              <span className="stat-lbl">{history[0] ? new Date(history[0].payment_date).toLocaleDateString() : '---'}</span>
            </div>
          </div>
        </div>

        {/* Payment History Table */}
        <div className="history-section">
          <div className="section-header">
            <h3><History size={20} /> Historial de Transacciones</h3>
          </div>
          
          <div className="table-wrapper">
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Monto</th>
                  <th>Días Añadidos</th>
                  <th>Registrado por</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {history.length > 0 ? history.map(p => (
                  <tr key={p.id}>
                    <td className="date-cell">{new Date(p.payment_date).toLocaleDateString()}</td>
                    <td className="amount-cell">S/ {p.amount?.toFixed(2)}</td>
                    <td className="days-cell">+{p.days_added} días</td>
                    <td className="reg-cell">{p.registered_by || 'Sistema'}</td>
                    <td><span className="success-pill">Completado</span></td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="empty-table">No se encontraron pagos registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionView;
