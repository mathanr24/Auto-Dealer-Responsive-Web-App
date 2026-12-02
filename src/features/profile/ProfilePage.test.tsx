import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import ProfilePage from './ProfilePage';
import { renderWithProviders } from '../../test/testUtils';
import { server } from '../../mocks/server';

describe('ProfilePage', () => {
  test('renders owner details, saved bikes, and bookings', async () => {
    renderWithProviders(<ProfilePage />, { initialEntries: ['/profile'] });

    expect(await screen.findByText(/Aarav Sharma/i)).toBeInTheDocument();
    expect(screen.getByText(/My Garage \(3\)/i)).toBeInTheDocument();
    expect(screen.getByText(/#BK-1042/i)).toBeInTheDocument();
  });

  test('renders empty garage state when owner has no saved vehicles', async () => {
    server.use(
      http.get('/api/profile', () =>
        HttpResponse.json({
          profile: {
            id: 'owner-1',
            name: 'Aarav Sharma',
            phone: '9811044210',
            email: 'aarav.sharma@delhimail.in',
            preferredHub: 'Karol Bagh',
            city: 'New Delhi',
            ownedVehicleIds: [],
          },
          vehicles: [],
          bookings: [],
        })
      )
    );

    renderWithProviders(<ProfilePage />, { initialEntries: ['/profile'] });
    expect(await screen.findByText(/No two-wheelers saved yet/i)).toBeInTheDocument();
  });
});
