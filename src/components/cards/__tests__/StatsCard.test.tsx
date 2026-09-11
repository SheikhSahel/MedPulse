import { render, screen } from '@testing-library/react';
import { StatsCard } from '@/components/cards/StatsCard';

describe('StatsCard', () => {
  const defaultProps = {
    label: 'Total Patients',
    value: 150,
    change: 12,
    icon: <span data-testid="icon">🏥</span>,
    trend: 'up' as const,
  };

  it('renders label and value', () => {
    render(<StatsCard {...defaultProps} />);
    expect(screen.getByText('Total Patients')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
  });

  it('renders trend up with positive change', () => {
    render(<StatsCard {...defaultProps} change={12} trend="up" />);
    expect(screen.getByText('+12% from last week')).toBeInTheDocument();
  });

  it('renders trend down with negative change', () => {
    render(<StatsCard {...defaultProps} change={-8} trend="down" />);
    expect(screen.getByText('-8% from last week')).toBeInTheDocument();
  });

  it('renders neutral trend', () => {
    render(<StatsCard {...defaultProps} change={0} trend="neutral" />);
    expect(screen.getByText('No change')).toBeInTheDocument();
  });

  it('renders string value', () => {
    render(<StatsCard {...defaultProps} value="$9,800" />);
    expect(screen.getByText('$9,800')).toBeInTheDocument();
  });

  it('renders sparkline when provided', () => {
    render(<StatsCard {...defaultProps} sparklineData={[10, 20, 15, 25, 30]} />);
    // Sparkline is an SVG element
    const svg = document.querySelector('svg');
    expect(svg).toBeTruthy();
  });

  it('renders icon', () => {
    render(<StatsCard {...defaultProps} />);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });
});
