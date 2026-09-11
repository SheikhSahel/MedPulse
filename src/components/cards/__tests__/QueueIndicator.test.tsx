import { render, screen } from '@testing-library/react';
import { I18nProvider } from '@/lib/i18n';
import { QueueIndicator } from '@/components/cards/QueueIndicator';

function renderWithProviders(ui: React.ReactElement) {
  return render(<I18nProvider>{ui}</I18nProvider>);
}

const queue = [
  { id: 'Q1', name: 'Anna Bell', waitMinutes: 12, priority: 'urgent' as const },
  { id: 'Q2', name: 'Marcus Lee', waitMinutes: 5, priority: 'standard' as const },
];

describe('QueueIndicator', () => {
  it('renders queue title and items', () => {
    renderWithProviders(<QueueIndicator queue={queue} />);

    expect(screen.getByText('Live Patient Queue')).toBeInTheDocument();
    expect(screen.getByText('Anna Bell')).toBeInTheDocument();
    expect(screen.getByText('Marcus Lee')).toBeInTheDocument();
  });

  it('renders wait times for each patient', () => {
    renderWithProviders(<QueueIndicator queue={queue} />);
    expect(screen.getByText(/12.*min/)).toBeInTheDocument();
    expect(screen.getByText(/5.*min/)).toBeInTheDocument();
  });

  it('renders priority badges', () => {
    renderWithProviders(<QueueIndicator queue={queue} />);
    expect(screen.getByText('urgent')).toBeInTheDocument();
    expect(screen.getByText('standard')).toBeInTheDocument();
  });

  it('renders empty state when queue is empty', () => {
    renderWithProviders(<QueueIndicator queue={[]} />);
    expect(screen.getByText('Queue is empty')).toBeInTheDocument();
  });

  it('renders custom title when provided', () => {
    renderWithProviders(<QueueIndicator title="My Queue" queue={queue} />);
    expect(screen.getByText('My Queue')).toBeInTheDocument();
  });
});
