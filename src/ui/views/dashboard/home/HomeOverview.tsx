import React from 'react';
import { TrendingUp, Users, Calendar, Award } from 'lucide-react';
import './HomeOverview.css';

const homeCards = [
  { title: 'Nuevas Hoy', value: '24', icon: <TrendingUp size={24} />, color: '#38bdf8' },
  { title: 'Suscripción', value: '14 días', icon: <Calendar size={24} />, color: '#fbbf24' },
  { title: 'Palabras Clave', value: '8', icon: <Award size={24} />, color: '#a855f7' },
  { title: 'Alertas Enviadas', value: '1,240', icon: <Users size={24} />, color: '#10b981' },
];

const HomeOverview: React.FC = () => {
  return (
    <div className="home-overview">
      <div className="overview-grid">
        {homeCards.map((card, index) => (
          <div key={index} className="metric-card">
            <div className="card-left">
              <span className="card-title">{card.title}</span>
              <span className="card-value">{card.value}</span>
            </div>
            <div className="card-icon" style={{ backgroundColor: `${card.color}15`, color: card.color }}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="welcome-banner">
        <div className="banner-text">
          <h2>¡Qué alegría verte de nuevo!</h2>
          <p>Hoy hemos encontrado varias oportunidades interesantes para tu empresa en el SEACE. ¡No dejes que se escapen!</p>
          <button className="btn-banner">Ver Oportunidades</button>
        </div>
      </div>
    </div>
  );
};

export default HomeOverview;
