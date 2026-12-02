import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { EmptyState, LoadingSkeleton } from './components/layout/PageStatus';

const HomePage = lazy(() => import('./features/home/HomePage'));
const VehicleListPage = lazy(() => import('./features/vehicles/VehicleListPage'));
const VehicleDetailPage = lazy(() => import('./features/vehicles/VehicleDetailPage'));
const BookingFormPage = lazy(() => import('./features/booking/BookingFormPage'));
const ProfilePage = lazy(() => import('./features/profile/ProfilePage'));
const AdminPage = lazy(() => import('./features/admin/AdminPage'));

export function AppRoutes() {
  return (
    <AppShell>
      <Suspense fallback={<LoadingSkeleton count={2} />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/vehicles" element={<VehicleListPage />} />
          <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
          <Route path="/book" element={<BookingFormPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route
            path="*"
            element={
              <EmptyState
                title="Page not found"
                description="The requested screen does not exist."
                action={
                  <Link to="/" className="btn btn-primary">
                    Return Home
                  </Link>
                }
              />
            }
          />
        </Routes>
      </Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
