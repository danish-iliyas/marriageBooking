import { useState, useEffect } from 'react';
import API from '../api/axios';
import { MapPin, Building2, CheckCircle, Clock } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCities: 0,
    totalHalls: 0,
    activeHalls: 0,
    pendingHalls: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [citiesRes, hallsRes] = await Promise.all([
        API.get('/admin/cities'),
        API.get('/admin/halls?limit=1000'),
      ]);

      const cities = citiesRes.data.cities || [];
      const halls = hallsRes.data.halls || [];

      setStats({
        totalCities: cities.length,
        totalHalls: halls.length,
        activeHalls: halls.filter((h) => h.status === 'active').length,
        pendingHalls: halls.filter((h) => h.status === 'pending').length,
      });
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <span className="loading-text">Loading dashboard...</span>
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Cities',
      value: stats.totalCities,
      icon: MapPin,
      color: 'primary',
    },
    {
      label: 'Total Halls',
      value: stats.totalHalls,
      icon: Building2,
      color: 'info',
    },
    {
      label: 'Active Halls',
      value: stats.activeHalls,
      icon: CheckCircle,
      color: 'success',
    },
    {
      label: 'Pending Halls',
      value: stats.pendingHalls,
      icon: Clock,
      color: 'warning',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-header__title">Dashboard Overview</h2>
          <p className="page-header__subtitle">Welcome back! Here's what's happening.</p>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div className="stat-card" key={card.label}>
              <div className={`stat-card__icon stat-card__icon--${card.color}`}>
                <Icon size={24} />
              </div>
              <div className="stat-card__info">
                <div className="stat-card__label">{card.label}</div>
                <div className="stat-card__value">{card.value}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
