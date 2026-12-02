import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetBookingsQuery, useUpdateBookingStatusMutation } from '../../app/api';
import { StatusBadge } from '../../components/ui/Badge';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../../components/layout/PageStatus';
import type { BookingStatus } from '../../types';

const HUBS = ['Karol Bagh', 'Okhla Phase II', 'Rohini Sector 7', 'Lajpat Nagar'];
const STATUSES: BookingStatus[] = [
  'Scheduled',
  'In Service Bay',
  'Ready for Pickup',
  'Completed',
];

export default function AdminPage() {
  const [q, setQ] = useState('');
  const [hub, setHub] = useState('all');
  const [status, setStatus] = useState('all');
  const [simulateError, setSimulateError] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const { data: bookings, isLoading, isError, refetch } = useGetBookingsQuery({
    q,
    hub,
    status,
    simulateError,
  });

  const [updateStatus, { isLoading: isUpdating }] = useUpdateBookingStatusMutation();

  const handleStatusChange = async (id: string, nextStatus: BookingStatus) => {
    try {
      await updateStatus({ id, status: nextStatus }).unwrap();
      setAnnouncement(`Updated booking ${id} status to ${nextStatus}`);
    } catch {
      setAnnouncement(`Failed to update booking ${id}`);
    }
  };

  const counts = STATUSES.reduce<Record<BookingStatus, number>>(
    (acc, s) => {
      acc[s] = (bookings ?? []).filter((b) => b.status === s).length;
      return acc;
    },
    { Scheduled: 0, 'In Service Bay': 0, 'Ready for Pickup': 0, Completed: 0 }
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Advisor Console</h1>
          <p className="page-subtitle">
            Manage Delhi hub service bays, filter bookings, and update live vehicle statuses.
          </p>
        </div>
        <button
          type="button"
          className={simulateError ? 'btn btn-primary' : 'btn btn-danger-outline'}
          onClick={() => setSimulateError((prev) => !prev)}
          aria-pressed={simulateError}
        >
          {simulateError ? 'Restore Queue API' : 'Simulate Queue Error'}
        </button>
      </div>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <section className="grid grid-4" style={{ marginBottom: '1.25rem' }} aria-label="Queue summary">
        {STATUSES.map((s) => (
          <div key={s} className="card">
            <div style={{ fontSize: '1.45rem', fontWeight: 700 }}>{counts[s]}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{s}</div>
          </div>
        ))}
      </section>

      <section className="card" style={{ marginBottom: '1.25rem' }} aria-label="Filter advisor queue">
        <div
          style={{
            display: 'grid',
            gap: '0.75rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          }}
        >
          <div className="field">
            <label htmlFor="admin-search" className="field-label">
              Search Queue
            </label>
            <input
              id="admin-search"
              type="search"
              className="field-input"
              placeholder="Booking ID, reg, customer..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="admin-hub" className="field-label">
              Hub
            </label>
            <select
              id="admin-hub"
              className="field-select"
              value={hub}
              onChange={(e) => setHub(e.target.value)}
            >
              <option value="all">All Hubs</option>
              {HUBS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="admin-status" className="field-label">
              Status
            </label>
            <select
              id="admin-status"
              className="field-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {isLoading ? (
        <LoadingSkeleton count={3} />
      ) : isError ? (
        <ErrorBanner
          message="Could not load the service advisor queue."
          onRetry={() => {
            setSimulateError(false);
            refetch();
          }}
        />
      ) : !bookings || bookings.length === 0 ? (
        <EmptyState
          title="No bookings match the current filters"
          description="Try clearing your search or status filter."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setQ('');
                setHub('all');
                setStatus('all');
              }}
            >
              Reset Queue Filters
            </button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="card admin-table-wrap" style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Booking &amp; Vehicle</th>
                  <th scope="col">Owner &amp; Hub</th>
                  <th scope="col">Schedule</th>
                  <th scope="col">Current Status</th>
                  <th scope="col">Update Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td style={{ maxWidth: '280px' }}>
                      <div style={{ fontWeight: 700 }}>#{b.id}</div>
                      <div className="wrap-anywhere" style={{ fontWeight: 600 }}>
                        {b.vehicleModel}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        {b.registrationNumber}
                        {b.vehicleId && b.vehicleId !== 'veh-custom' && (
                          <>
                            {' • '}
                            <Link to={`/vehicles/${b.vehicleId}`}>Details</Link>
                          </>
                        )}
                      </div>
                    </td>
                    <td style={{ maxWidth: '220px' }}>
                      <div className="wrap-anywhere" style={{ fontWeight: 600 }}>
                        {b.ownerName}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        {b.hub} • {b.ownerPhone}
                      </div>
                    </td>
                    <td>
                      <div>{b.preferredDate}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        {b.preferredSlot}
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={b.status} />
                    </td>
                    <td>
                      <label htmlFor={`status-${b.id}`} className="sr-only">
                        Update status for booking {b.id}
                      </label>
                      <select
                        id={`status-${b.id}`}
                        className="field-select"
                        value={b.status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleStatusChange(b.id, e.target.value as BookingStatus)
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="admin-cards-wrap">
            {bookings.map((b) => (
              <article key={b.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <strong>#{b.id}</strong>
                  <StatusBadge status={b.status} />
                </div>
                <p className="wrap-anywhere" style={{ margin: '0 0 0.25rem', fontWeight: 700 }}>
                  {b.vehicleModel}
                </p>
                <p className="wrap-anywhere" style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  {b.registrationNumber} • {b.ownerName} • {b.hub} ({b.preferredDate})
                </p>
                <div className="field">
                  <label htmlFor={`mobile-status-${b.id}`} className="field-label">
                    Update Status
                  </label>
                  <select
                    id={`mobile-status-${b.id}`}
                    className="field-select"
                    value={b.status}
                    disabled={isUpdating}
                    onChange={(e) =>
                      handleStatusChange(b.id, e.target.value as BookingStatus)
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
