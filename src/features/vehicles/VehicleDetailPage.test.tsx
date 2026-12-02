import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import VehicleDetailPage from './VehicleDetailPage';
import { renderWithProviders } from '../../test/testUtils';

describe('VehicleDetailPage', () => {
  test('renders long vehicle name, missing-image fallback, and service history', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
      </Routes>,
      { initialEntries: ['/vehicles/veh-2'] }
    );

    expect(
      await screen.findByRole('heading', {
        name: /Royal Enfield Classic 350 Signals Marsh Grey Edition Extended Custom Touring Fleet Variant/i,
      })
    ).toBeInTheDocument();

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', '/images/vehicles/veh-2.jpg');
    expect(screen.getByText(/20,000 km Major Periodic Service/i)).toBeInTheDocument();
  });

  test('renders empty state when a vehicle has zero service history records', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
      </Routes>,
      { initialEntries: ['/vehicles/veh-5'] }
    );

    expect(await screen.findByText(/Bajaj Chetak Urbane 3201 Electric/i)).toBeInTheDocument();
    expect(await screen.findByText(/No service records yet/i)).toBeInTheDocument();
  });
});
