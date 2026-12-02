import type { ReactNode } from 'react';

export function LoadingSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-2" role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card" aria-hidden="true">
          <div className="skeleton" style={{ height: '140px', marginBottom: '0.75rem' }} />
          <div className="skeleton" style={{ height: '20px', width: '70%', marginBottom: '0.5rem' }} />
          <div className="skeleton" style={{ height: '16px', width: '45%' }} />
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <section className="card" style={{ textAlign: 'center', padding: '2rem 1rem' }}>
      <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem' }}>{title}</h2>
      <p style={{ margin: '0 0 1rem', color: 'var(--color-text-muted)' }}>{description}</p>
      {action}
    </section>
  );
}

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="alert-error" role="alert">
      <p style={{ margin: '0 0 0.5rem', fontWeight: 700 }}>Something went wrong</p>
      <p style={{ margin: '0 0 0.75rem' }}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
