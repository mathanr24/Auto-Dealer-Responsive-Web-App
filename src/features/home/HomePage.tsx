import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGetStatsQuery } from '../../app/api';

const DELHI_HUBS = [
  {
    name: 'Karol Bagh',
    address: 'Nai Walan, Karol Bagh, Central Delhi',
    hours: '09:00 AM – 07:30 PM',
    specialty: 'Scooters & Commuters',
  },
  {
    name: 'Okhla Phase II',
    address: 'Block B-42, Okhla Industrial Area, South Delhi',
    hours: '09:00 AM – 08:00 PM',
    specialty: 'Cruisers & Heavy Bikes',
  },
  {
    name: 'Rohini Sector 7',
    address: 'Naharpur Main Road, Rohini, North-West Delhi',
    hours: '09:30 AM – 07:30 PM',
    specialty: 'Sport & Multi-Brand',
  },
  {
    name: 'Lajpat Nagar',
    address: 'Ring Road Service Lane, Lajpat Nagar IV',
    hours: '09:00 AM – 08:00 PM',
    specialty: 'EV Diagnostics & Scooters',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [regQuery, setRegQuery] = useState('');
  const { data: stats, isLoading } = useGetStatsQuery();

  const handleQuickLookup = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = regQuery.trim();
    navigate(trimmed ? `/vehicles?q=${encodeURIComponent(trimmed)}` : '/vehicles');
  };

  return (
    <div>
      <section className="hero" aria-labelledby="hero-heading">
        <div>
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.78rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#93c5fd',
              marginBottom: '0.5rem',
            }}
          >
            Delhi NCR Authorised Service Network
          </span>
          <h1 id="hero-heading" className="page-title" style={{ color: '#ffffff' }}>
            Fast Two-Wheeler Service &amp; History Tracker
          </h1>
          <p>
            Book scheduled maintenance, track live bay progress, and inspect full service logs
            across Delhi MotoCare’s four NCR service hubs.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.1rem' }}>
            <Link to="/book" className="btn btn-primary">
              Book a Service
            </Link>
            <Link
              to="/vehicles"
              className="btn btn-secondary"
              style={{ background: '#ffffff', color: '#0f172a', borderColor: '#ffffff' }}
            >
              Track Vehicles
            </Link>
          </div>
        </div>

        <aside className="hero-panel" aria-label="Service highlights">
          <h2 style={{ margin: '0 0 0.65rem', fontSize: '1rem', color: '#ffffff' }}>
            Why riders choose Delhi MotoCare
          </h2>
          <ul
            style={{
              margin: 0,
              paddingLeft: '1.15rem',
              display: 'grid',
              gap: '0.45rem',
              fontSize: '0.9rem',
              color: '#e2e8f0',
            }}
          >
            <li>Transparent upfront service packages from ₹999</li>
            <li>Doorstep pickup &amp; drop within 8 km of any hub</li>
            <li>EV &amp; petrol certified technicians across 4 Delhi centers</li>
            <li>Complete digital service &amp; warranty history</li>
          </ul>
        </aside>
      </section>

      <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="lookup-heading">
        <h2 id="lookup-heading" style={{ margin: '0 0 0.75rem', fontSize: '1.1rem' }}>
          Quick Registration or Model Lookup
        </h2>
        <form
          onSubmit={handleQuickLookup}
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-end' }}
        >
          <div className="field" style={{ flex: '1 1 240px' }}>
            <label htmlFor="quick-reg" className="field-label">
              Registration number, model, or owner
            </label>
            <input
              id="quick-reg"
              type="text"
              className="field-input"
              placeholder="e.g. DL-01-AB-4821 or Activa"
              value={regQuery}
              onChange={(e) => setRegQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Search Directory
          </button>
        </form>
      </section>

      <section style={{ marginBottom: '1.75rem' }} aria-labelledby="stats-heading">
        <h2 id="stats-heading" style={{ margin: '0 0 0.75rem', fontSize: '1.15rem' }}>
          Live Dealership Snapshot
        </h2>
        <div className="grid grid-4">
          <div className="card kpi-card">
            <div className="kpi-value" style={{ color: 'var(--color-primary)' }}>
              {isLoading ? '…' : stats?.totalVehicles ?? 0}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
              Tracked Vehicles
            </div>
          </div>
          <div className="card kpi-card" style={{ borderTopColor: '#d97706' }}>
            <div className="kpi-value" style={{ color: 'var(--color-warning-text)' }}>
              {isLoading ? '…' : stats?.activeInBay ?? 0}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
              In Service Bay
            </div>
          </div>
          <div className="card kpi-card" style={{ borderTopColor: '#0284c7' }}>
            <div className="kpi-value" style={{ color: 'var(--color-ready-text)' }}>
              {isLoading ? '…' : stats?.scheduledCount ?? 0}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
              Upcoming Bookings
            </div>
          </div>
          <div className="card kpi-card" style={{ borderTopColor: '#0f172a' }}>
            <div className="kpi-value" style={{ color: 'var(--color-text)' }}>
              {isLoading ? '…' : stats?.hubsCount ?? 4}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
              Delhi NCR Hubs
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="hubs-heading">
        <h2 id="hubs-heading" style={{ margin: '0 0 0.75rem', fontSize: '1.15rem' }}>
          Delhi Dealership Service Hubs
        </h2>
        <div className="grid grid-2">
          {DELHI_HUBS.map((hub) => (
            <article key={hub.name} className="card card-interactive">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.08rem' }}>{hub.name}</h3>
                <span className="badge badge-scheduled">{hub.specialty}</span>
              </div>
              <p style={{ margin: '0 0 0.35rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                {hub.address}
              </p>
              <p style={{ margin: '0 0 0.85rem', fontSize: '0.85rem', fontWeight: 600 }}>
                Hours: {hub.hours}
              </p>
              <Link
                to={`/vehicles?hub=${encodeURIComponent(hub.name)}`}
                className="btn btn-secondary"
              >
                View {hub.name} Vehicles
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
