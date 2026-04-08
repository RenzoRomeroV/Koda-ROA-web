import React from 'react';
import { AlertTriangle, MessageCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import './ExpiredSubscriptionView.css';

const ExpiredSubscriptionView: React.FC = () => {
  const WHATSAPP_NUMBER = "51999999999"; // Reemplazar con tu número real
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=Hola,%20mi%20suscripción%20en%20KODA%20ha%20vencido%20y%20deseo%20renovarla.`;

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="expired-icon">
          <AlertTriangle size={64} color="#e11d48" />
        </div>
        
        <div className="auth-header">
          <h1>Suscripción Vencida</h1>
          <p>Tu acceso a la plataforma KODA ha finalizado. Para seguir rastreando oportunidades, por favor renueva tu plan.</p>
        </div>

        <div className="action-box">
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
            <MessageCircle size={20} />
            Contactar por WhatsApp
          </a>
          
          <Link to="/login" className="btn-back">
            <ArrowLeft size={18} />
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ExpiredSubscriptionView;
