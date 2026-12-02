import { screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import HomePage from './HomePage';
import { renderWithProviders } from '../../test/testUtils';

describe('HomePage', () => {
  test('renders Delhi hubs, live dealership stats, and passes accessibility checks', async () => {
    const { container } = renderWithProviders(<HomePage />, { initialEntries: ['/'] });

    expect(
      screen.getByRole('heading', { name: /Fast Two-Wheeler Service & History Tracker/i })
    ).toBeInTheDocument();

    expect(await screen.findByText('10')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Karol Bagh' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Okhla Phase II' })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
