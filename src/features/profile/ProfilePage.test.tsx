import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProfilePage from './ProfilePage';
import { renderWithProviders } from '../../test/testUtils';

describe('ProfilePage', () => {
  test('renders owner details, saved bikes, bookings, and empty garage simulation', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProfilePage />, { initialEntries: ['/profile'] });

    expect(await screen.findByText(/Aarav Sharma/i)).toBeInTheDocument();
    expect(screen.getByText(/My Garage \(3\)/i)).toBeInTheDocument();
    expect(screen.getByText(/#BK-1042/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Simulate Empty Garage/i }));
    expect(await screen.findByText(/No two-wheelers saved yet/i)).toBeInTheDocument();
  });
});
