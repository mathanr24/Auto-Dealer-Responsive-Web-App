import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGetVehiclesQuery } from '../../app/api';
import { VehicleCard } from './VehicleCard';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState, ErrorBanner, LoadingSkeleton } from '../../components/layout/PageStatus';
import type { VehicleQueryParams } from '../../types';

const HUBS = ['Karol Bagh', 'Okhla Phase II', 'Rohini Sector 7', 'Lajpat Nagar'];
const STATUSES = ['Scheduled', 'In Service Bay', 'Ready for Pickup', 'Completed'];

export default function VehicleListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [simulateError, setSimulateError] = useState(false);

  const q = searchParams.get('q') ?? '';
  const hub = searchParams.get('hub') ?? 'all';
  const fuelType = searchParams.get('fuelType') ?? 'all';
  const status = searchParams.get('status') ?? 'all';
  const sort = (searchParams.get('sort') as VehicleQueryParams['sort']) ?? 'recent';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const { data, isLoading, isFetching, isError, refetch } = useGetVehiclesQuery({
    q,
    hub,
    fuelType,
    status,
    sort,
    page,
    limit: 4,
    simulateError,
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSimulateError(false);
    setSearchParams({});
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vehicle &amp; Service Directory</h1>
          <p className="page-subtitle">
            Search two-wheelers across Delhi MotoCare hubs, filter by status, and inspect service logs.
          </p>
        </div>
        <button
          type="button"
          className={simulateError ? 'btn btn-primary' : 'btn btn-danger-outline'}
          onClick={() => setSimulateError((prev) => !prev)}
          aria-pressed={simulateError}
        >
          {simulateError ? 'Restore API' : 'Simulate API Error'}
        </button>
      </div>

      <section className="card" style={{ marginBottom: '1.25rem' }} aria-label="Search and filter vehicles">
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="field">
            <label htmlFor="vehicle-search" className="field-label">
              Search
            </label>
            <input
              id="vehicle-search"
              type="search"
              className="field-input"
              placeholder="Model, reg no, owner..."
              value={q}
              onChange={(e) => updateParam('q', e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="hub-filter" className="field-label">
              Delhi Hub
            </label>
            <select
              id="hub-filter"
              className="field-select"
              value={hub}
              onChange={(e) => updateParam('hub', e.target.value)}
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
            <label htmlFor="fuel-filter" className="field-label">
              Fuel Type
            </label>
            <select
              id="fuel-filter"
              className="field-select"
              value={fuelType}
              onChange={(e) => updateParam('fuelType', e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Electric">Electric</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="status-filter" className="field-label">
              Service Status
            </label>
            <select
              id="status-filter"
              className="field-select"
              value={status}
              onChange={(e) => updateParam('status', e.target.value)}
            >
              <option value="all">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="sort-order" className="field-label">
              Sort By
            </label>
            <select
              id="sort-order"
              className="field-select"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
            >
              <option value="recent">Recent Service</option>
              <option value="odometer_desc">Odometer (High → Low)</option>
              <option value="odometer_asc">Odometer (Low → High)</option>
              <option value="name_asc">Model Name (A → Z)</option>
            </select>
          </div>
        </div>
      </section>

      <div aria-live="polite" className="sr-only">
        {isFetching ? 'Updating vehicle list' : data ? `Showing ${data.data.length} of ${data.total} vehicles` : ''}
      </div>

      {isLoading ? (
        <LoadingSkeleton count={4} />
      ) : isError ? (
        <ErrorBanner
          message="Could not fetch vehicles from the Delhi MotoCare service API."
          onRetry={() => {
            setSimulateError(false);
            refetch();
          }}
        />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          title="No matching vehicles found"
          description="Try clearing one or more filters or searching with a different registration number."
          action={
            <button type="button" className="btn btn-primary" onClick={resetAllFilters}>
              Reset All Filters
            </button>
          }
        />
      ) : (
        <>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            Showing <strong>{data.data.length}</strong> of <strong>{data.total}</strong> vehicles
            {isFetching ? ' (refreshing…)' : ''}
          </p>

          <div className="grid grid-2">
            {data.data.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalItems={data.total}
            onPageChange={(nextPage) => updateParam('page', String(nextPage))}
          />
        </>
      )}
    </div>
  );
}
