import { fireEvent, render, screen } from '@testing-library/react';
import { SafeImage } from './SafeImage';

describe('SafeImage', () => {
  test('renders fallback SVG when src is null or fails to load', () => {
    const { rerender } = render(<SafeImage src={null} alt="Test Bike" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/icons/vehicle-fallback.svg');

    rerender(<SafeImage src="/images/missing-404.jpg" alt="Test Bike" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', '/images/missing-404.jpg');

    fireEvent.error(img);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/icons/vehicle-fallback.svg');
  });
});
