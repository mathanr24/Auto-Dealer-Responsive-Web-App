import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetProfileQuery } from '../../app/api';
import { StatusBadge } from '../../components/ui/Badge';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../../components/layout/PageStatus';

export default function ProfilePage() {
  const [emptyGarage, setEmptyGarage] = useState(false);
  const { data, isLoading, isError, refetch } = useGetProfileQuery({ emptyGarage });

  if (isLoading) {
    return <LoadingSkeleton count={2} />;
  }

  if (isError || !data) {
    return (
      <ErrorBanner
        message="Unable to load your owner profile right now."
        onRetry={() => refetch()}
      />
    );
  }

  const { profile, vehicles, bookings } = data;
  const initials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Owner Profile &amp; Garage</h1>
          <p className="page-subtitle">Manage your saved two-wheelers and track upcoming service slots.</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setEmptyGarage((prev) => !prev)}
          aria-pressed={emptyGarage}
        >
          {emptyGarage ? 'Show Saved Bikes' : 'Simulate Empty Garage'}
        </button>
      </div>

      <section className="card" style={{ marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div
          aria-hidden="true"
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'var(--color-primary)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '1.15rem',
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.2rem' }}>{profile.name}</h2>
          <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            +91 {profile.phone} • {profile.email} • Preferred Hub: <strong>{profile.preferredHub}</strong> ({profile.city})
          </p>
        </div>
      </section>

      <section style={{ marginBottom: '1.5rem' }} aria-labelledby="garage-heading">
        <h2 id="garage-heading" style={{ margin: '0 0 0.75rem', fontSize: '1.15rem' }}>
          My Garage ({vehicles.length})
        </h2>

        {vehicles.length === 0 ? (
          <EmptyState
            title="No two-wheelers saved yet"
            description="Add a booking using your registration number to start tracking your vehicle's service history."
            action={
              <Link to="/book" className="btn btn-primary">
                Book Your First Service
              </Link>
            }
          />
        ) : (
          <div className="grid grid-3">
            {vehicles.map((v) => (
              <article key={v.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <h3 className="wrap-anywhere" style={{ margin: 0, fontSize: '1.02rem' }}>
                    {v.modelName}
                  </h3>
                  <StatusBadge status={v.currentStatus} />
                </div>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  {v.registrationNumber} • Next due: {v.nextServiceDue}
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
                  <Link to={`/vehicles/${v.id}`} className="btn btn-secondary" style={{ flex: 1 }}>
                    History
                  </Link>
                  <Link to={`/book?vehicleId=${v.id}`} className="btn btn-primary" style={{ flex: 1 }}>
                    Book
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="my-bookings-heading">
        <h2 id="my-bookings-heading" style={{ margin: '0 0 0.75rem', fontSize: '1.15rem' }}>
          My Service Bookings ({bookings.length})
        </h2>

        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings found"
            description="You have no active or historical bookings."
            action={
              <Link to="/book" className="btn btn-primary">
                Schedule Service
              </Link>
            }
          />
        ) : (
          <div className="grid">
            {bookings.map((b) => (
              <article key={b.id} className="card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div>
                    <h3 className="wrap-anywhere" style={{ margin: '0 0 0.25rem', fontSize: '1.02rem' }}>
                      #{b.id} — {b.vehicleModel} ({b.registrationNumber})
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      {b.servicePackage} • {b.hub} • {b.preferredDate} at {b.preferredSlot}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
