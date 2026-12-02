import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import BookingFormPage from './BookingFormPage';
import { renderWithProviders } from '../../test/testUtils';

describe('BookingFormPage', () => {
  test('validates each step accessibly and submits a booking to the mock API', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<BookingFormPage />, {
      initialEntries: ['/book'],
    });

    // Step 1 validation error when empty
    await user.click(screen.getByRole('button', { name: /Next Step/i }));
    const alerts = await screen.findAllByRole('alert');
    expect(alerts[0]).toHaveTextContent(/Please fix 2 error/i);
    expect(screen.getByLabelText(/Registration Number/i)).toHaveAttribute('aria-invalid', 'true');

    // Fill Step 1
    await user.type(screen.getByLabelText(/Registration Number/i), 'DL-01-XY-7788');
    await user.type(screen.getByLabelText(/Make & Model/i), 'Honda CB350 RS');
    await user.click(screen.getByRole('button', { name: /Next Step/i }));

    // Step 2
    expect(
      await screen.findByRole('heading', { name: /Step 2: Service Package & Delhi Hub/i })
    ).toBeInTheDocument();

    // Trigger Step 2 validation error (missing hub & date)
    await user.click(screen.getByRole('button', { name: /Next Step/i }));
    const hubErrors = await screen.findAllByText(/Please select a Delhi service hub/i);
    expect(hubErrors.length).toBeGreaterThan(0);

    await user.selectOptions(screen.getByLabelText(/Delhi Dealership Hub/i), 'Karol Bagh');
    await user.type(screen.getByLabelText(/Preferred Date/i), '2026-12-10');
    await user.click(screen.getByRole('button', { name: /Next Step/i }));

    // Step 3
    expect(
      await screen.findByRole('heading', { name: /Step 3: Owner Contact & Notes/i })
    ).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Owner Full Name/i), 'Priya Sharma');
    await user.type(screen.getByLabelText(/Mobile Number/i), '9811122233');
    await user.click(screen.getByRole('button', { name: /Next Step/i }));

    // Step 4 Review & Accessibility check
    expect(
      await screen.findByRole('heading', { name: /Step 4: Review & Confirm Booking/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Honda CB350 RS \(DL-01-XY-7788\)/i)).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    // Confirm submission
    await user.click(screen.getByRole('button', { name: /Confirm Service Booking/i }));
    expect(await screen.findByText(/Service Booking Confirmed!/i)).toBeInTheDocument();
    expect(screen.getByText(/#BK-/i)).toBeInTheDocument();
  });
});
