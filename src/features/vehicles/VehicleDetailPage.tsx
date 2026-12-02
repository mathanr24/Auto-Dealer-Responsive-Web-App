import { Link, useParams } from 'react-router-dom';
import { useGetVehicleByIdQuery } from '../../app/api';
import { SafeImage } from '../../components/ui/SafeImage';
import { StatusBadge } from '../../components/ui/Badge';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../../components/layout/PageStatus';

export default function VehicleDetailPage() {
  const { id = '' } = useParams();
  const { data: vehicle, isLoading, isError, refetch } = useGetVehicleByIdQuery(id);

  if (isLoading) {
    return <LoadingSkeleton count={2} />;
  }

  if (isError || !vehicle) {
    return (
      <div>
        <p style={{ marginBottom: '1rem' }}>
          <Link to="/vehicles" className="btn btn-secondary">
            ← Back to Vehicles
          </Link>
        </p>
        <ErrorBanner
          message="We could not find details for this two-wheeler."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div>
      <p style={{ margin: '0 0 1rem' }}>
        <Link to="/vehicles" className="btn btn-secondary">
          ← Back to Vehicles
        </Link>
      </p>

      <section className="card detail-layout" style={{ marginBottom: '1.5rem' }}>
        <div className="vehicle-media-wrap">
          <SafeImage
            src={vehicle.imageUrl}
            alt={`${vehicle.modelName} (${vehicle.registrationNumber})`}
            width={360}
            height={225}
          />
        </div>

        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ minWidth: 0 }}>
              <h1 className="page-title wrap-anywhere">{vehicle.modelName}</h1>
              <p style={{ margin: '0 0 0.75rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                {vehicle.registrationNumber} • {vehicle.brand} ({vehicle.year})
              </p>
            </div>
            <StatusBadge status={vehicle.currentStatus} />
          </div>

          <dl
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.75rem',
              margin: '0 0 1rem',
            }}
          >
            <div>
              <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Owner</dt>
              <dd className="wrap-anywhere" style={{ margin: 0, fontWeight: 600 }}>
                {vehicle.ownerName}
              </dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Primary Hub</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{vehicle.primaryHub}</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Odometer</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>
                {vehicle.odometerKm.toLocaleString('en-IN')} km
              </dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Fuel / Powertrain</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{vehicle.fuelType}</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Warranty</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>
                {vehicle.warrantyActive ? `Active until ${vehicle.warrantyUntil}` : 'Expired'}
              </dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Next Service Due</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{vehicle.nextServiceDue}</dd>
            </div>
          </dl>

          <Link to={`/book?vehicleId=${vehicle.id}`} className="btn btn-primary">
            Book Service for This Two-Wheeler
          </Link>
        </div>
      </section>

      <section aria-labelledby="history-heading">
        <h2 id="history-heading" style={{ margin: '0 0 0.75rem', fontSize: '1.2rem' }}>
          Service History ({vehicle.serviceHistory.length})
        </h2>

        {vehicle.serviceHistory.length === 0 ? (
          <EmptyState
            title="No service records yet"
            description="This two-wheeler has not completed its first periodic service at Delhi MotoCare yet."
            action={
              <Link to={`/book?vehicleId=${vehicle.id}`} className="btn btn-primary">
                Schedule First Service
              </Link>
            }
          />
        ) : (
          <div className="grid">
            {vehicle.serviceHistory.map((record) => (
              <article key={record.id} className="card history-card">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{record.serviceType}</h3>
                  <span className="badge badge-completed">
                    ₹{record.costInr.toLocaleString('en-IN')}
                  </span>
                </div>
                <p style={{ margin: '0 0 0.4rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  {record.date} • {record.hub} • {record.odometerKm.toLocaleString('en-IN')} km • Advisor:{' '}
                  {record.advisorName}
                </p>
                <p style={{ margin: 0 }}>{record.notes}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
