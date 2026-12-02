import { Link } from 'react-router-dom';
import type { Vehicle } from '../../types';
import { SafeImage } from '../../components/ui/SafeImage';
import { StatusBadge } from '../../components/ui/Badge';

interface VehicleCardProps {
  vehicle: Vehicle;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  return (
    <article
      className="card card-interactive"
      style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
    >
      <div className="vehicle-media-wrap">
        <SafeImage
          src={vehicle.imageUrl}
          alt={`${vehicle.modelName} (${vehicle.registrationNumber})`}
        />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '0.5rem',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h2
            className="wrap-anywhere"
            style={{ margin: '0 0 0.25rem', fontSize: '1.08rem', lineHeight: 1.3 }}
          >
            {vehicle.modelName}
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: '0.85rem',
              fontWeight: 600,
              color: 'var(--color-text-muted)',
            }}
          >
            {vehicle.registrationNumber} • {vehicle.fuelType}
          </p>
        </div>
        <StatusBadge status={vehicle.currentStatus} />
      </div>

      <dl
        style={{
          margin: 0,
          paddingTop: '0.65rem',
          borderTop: '1px solid var(--color-border)',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.45rem 0.75rem',
          fontSize: '0.85rem',
        }}
      >
        <div>
          <dt style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>Owner</dt>
          <dd className="wrap-anywhere" style={{ margin: 0, fontWeight: 600 }}>
            {vehicle.ownerName}
          </dd>
        </div>
        <div>
          <dt style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>Hub</dt>
          <dd style={{ margin: 0, fontWeight: 600 }}>{vehicle.primaryHub}</dd>
        </div>
        <div>
          <dt style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>Odometer</dt>
          <dd className="tabular-nums" style={{ margin: 0, fontWeight: 600 }}>
            {vehicle.odometerKm.toLocaleString('en-IN')} km
          </dd>
        </div>
        <div>
          <dt style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>Records</dt>
          <dd className="tabular-nums" style={{ margin: 0, fontWeight: 600 }}>
            {vehicle.serviceHistory.length} services
          </dd>
        </div>
      </dl>

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.25rem' }}>
        <Link to={`/vehicles/${vehicle.id}`} className="btn btn-primary" style={{ flex: 1 }}>
          View History
        </Link>
        <Link to={`/book?vehicleId=${vehicle.id}`} className="btn btn-secondary">
          Book
        </Link>
      </div>
    </article>
  );
}
