import { render, screen, fireEvent } from '@testing-library/react';
import { AlertBanner } from '@/components/cards/AlertBanner';

describe('AlertBanner', () => {
  const defaultProps = {
    title: 'High occupancy alert',
    message: 'ICU and Cardiology are above 80% capacity today.',
    variant: 'warning' as const,
  };

  it('renders title and message', () => {
    render(<AlertBanner {...defaultProps} />);
    expect(screen.getByText('High occupancy alert')).toBeInTheDocument();
    expect(screen.getByText(/ICU and Cardiology/)).toBeInTheDocument();
  });

  it('renders with different variants', () => {
    const { rerender } = render(<AlertBanner {...defaultProps} variant="info" />);
    expect(screen.getByText('High occupancy alert')).toBeInTheDocument();
    
    rerender(<AlertBanner {...defaultProps} variant="warning" />);
    expect(screen.getByText('High occupancy alert')).toBeInTheDocument();
    
    rerender(<AlertBanner {...defaultProps} variant="success" />);
    expect(screen.getByText('High occupancy alert')).toBeInTheDocument();
  });

  it('dismisses when dismiss button is clicked', () => {
    render(<AlertBanner {...defaultProps} />);
    const dismissButton = screen.getByRole('button', { name: /dismiss/i });
    fireEvent.click(dismissButton);
    expect(screen.queryByText('High occupancy alert')).toBeNull();
  });

  it('does not render dismiss button when dismissible is false', () => {
    render(<AlertBanner {...defaultProps} dismissible={false} />);
    const dismissButton = screen.queryByRole('button', { name: /dismiss/i });
    expect(dismissButton).toBeNull();
  });
});
