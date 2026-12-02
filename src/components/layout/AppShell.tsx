import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/vehicles', label: 'Vehicles', end: false },
  { to: '/book', label: 'Book Service', end: false },
  { to: '/profile', label: 'Profile', end: false },
  { to: '/admin', label: 'Advisor', end: false },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container">
          <div className="nav-wrapper">
            <div className="nav-bar">
              <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none">
                  <circle cx="6.5" cy="16.5" r="3.5" stroke="#60a5fa" strokeWidth="2" />
                  <circle cx="17.5" cy="16.5" r="3.5" stroke="#60a5fa" strokeWidth="2" />
                  <path
                    d="M6.5 16.5L10.5 9.5H15L17.5 16.5M10.5 9.5L8.5 6.5M14.5 7H17L15 9.5"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Delhi MotoCare</span>
              </Link>

              <button
                type="button"
                className="nav-toggle"
                aria-expanded={menuOpen}
                aria-controls="primary-navigation"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                {menuOpen ? '✕' : '☰'}
              </button>
            </div>

            <nav aria-label="Primary">
              <ul id="primary-navigation" className={`nav-links ${menuOpen ? 'open' : ''}`}>
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className="nav-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          style={{
            background: 'var(--color-warning-bg)',
            color: 'var(--color-warning-text)',
            padding: '0.5rem 1rem',
            textAlign: 'center',
            fontWeight: 600,
            fontSize: '0.875rem',
          }}
        >
          You are offline — cached pages and previously viewed service logs remain available.
        </div>
      )}

      <main id="main-content" className="main-content" tabIndex={-1}>
        <div className="container">{children}</div>
      </main>

      <footer className="site-footer">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '0.5rem',
          }}
        >
          <span>Delhi MotoCare Group — Karol Bagh • Okhla Phase II • Rohini Sector 7 • Lajpat Nagar</span>
          <span>Two-Wheeler Service &amp; History Tracker</span>
        </div>
      </footer>
    </>
  );
}
