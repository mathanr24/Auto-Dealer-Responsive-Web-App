import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { Route, Routes } from 'react-router-dom';
import VehicleListPage from './VehicleListPage';
import { renderWithProviders } from '../../test/testUtils';

describe('VehicleListPage', () => {
  test('renders vehicle directory, filters, paginates, and handles empty/error states', async () => {
    const user = userEvent.setup();

    const { container } = renderWithProviders(
      <Routes>
        <Route path="/vehicles" element={<VehicleListPage />} />
      </Routes>,
      { initialEntries: ['/vehicles'] }
    );

    // Wait for initial seeded page 1 (4 items of 10 total, sorted by most recent service)
    expect(await screen.findByText(/Ola S1 Pro Gen 2/i)).toBeInTheDocument();
    expect(screen.getByText(/Showing 4 of 10 vehicles/i)).toBeInTheDocument();

    // Accessibility check
    const results = await axe(container);
    expect(results).toHaveNoViolations();

    // Pagination: move to page 2
    await user.click(screen.getByRole('button', { name: /Next page/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    });
    expect(await screen.findByText(/Honda Activa 6G H-Smart/i)).toBeInTheDocument();

    // Search filter with empty state
    const searchInput = screen.getByRole('searchbox', { name: /^Search$/i });
    await user.clear(searchInput);
    await user.type(searchInput, 'NON_EXISTENT_BIKE_999');

    expect(await screen.findByText(/No matching vehicles found/i)).toBeInTheDocument();

    // Reset filters restores list
    await user.click(screen.getByRole('button', { name: /Reset All Filters/i }));
    expect(await screen.findByText(/Showing 4 of 10 vehicles/i)).toBeInTheDocument();

    // Simulate API error and recover via Retry
    await user.click(screen.getByRole('button', { name: /Simulate API Error/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Something went wrong/i);

    await user.click(screen.getByRole('button', { name: /Retry/i }));
    expect(await screen.findByText(/Ola S1 Pro Gen 2/i)).toBeInTheDocument();
  });
});
