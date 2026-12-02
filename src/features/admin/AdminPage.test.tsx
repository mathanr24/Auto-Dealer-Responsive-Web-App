import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminPage from './AdminPage';
import { renderWithProviders } from '../../test/testUtils';

describe('AdminPage', () => {
  test('renders advisor queue, filters by hub, and updates booking status', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AdminPage />, { initialEntries: ['/admin'] });

    const select = await screen.findByLabelText(/Update status for booking BK-1042/i);
    expect(select).toHaveValue('Scheduled');

    await user.selectOptions(select, 'In Service Bay');

    await waitFor(() => {
      expect(screen.getByLabelText(/Update status for booking BK-1042/i)).toHaveValue(
        'In Service Bay'
      );
    });
    expect(screen.getByText(/Updated booking BK-1042 status to In Service Bay/i)).toBeInTheDocument();

    // Filter by hub
    await user.selectOptions(screen.getByLabelText(/^Hub$/i), 'Okhla Phase II');
    const matchingRows = await screen.findAllByText((_, el) => el?.textContent === '#BK-1039');
    expect(matchingRows.length).toBeGreaterThan(0);
  });
});
