import { render, screen } from '@testing-library/react';
import { I18nProvider } from '@/lib/i18n';
import { StatsCard } from '@/components/cards/StatsCard';
import { AlertBanner } from '@/components/cards/AlertBanner';
import { QueueIndicator } from '@/components/cards/QueueIndicator';
import { Sparkline } from '@/components/ui/Sparkline';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

function renderWithProviders(ui: React.ReactElement) {
  return render(<I18nProvider>{ui}</I18nProvider>);
}

describe('Component Integration Tests', () => {
  describe('StatsCard', () => {
    it('renders with all props correctly', () => {
      render(
        <StatsCard
          label="Total Patients"
          value={150}
          change={12}
          icon={<span>🏥</span>}
          trend="up"
          sparklineData={[10, 20, 15, 25, 30]}
        />
      );
      expect(screen.getByText('Total Patients')).toBeInTheDocument();
      expect(screen.getByText('150')).toBeInTheDocument();
      expect(screen.getByText('+12% from last week')).toBeInTheDocument();
    });

    it('renders string values correctly', () => {
      render(
        <StatsCard
          label="Revenue"
          value="$9,800"
          change={-5}
          icon={<span>💰</span>}
          trend="down"
        />
      );
      expect(screen.getByText('$9,800')).toBeInTheDocument();
      expect(screen.getByText('-5% from last week')).toBeInTheDocument();
    });
  });

  describe('AlertBanner', () => {
    it('renders all variants correctly', () => {
      const variants = ['info', 'warning', 'success'] as const;
      variants.forEach((variant) => {
        const { unmount } = render(
          <AlertBanner title="Test" message="Test message" variant={variant} />
        );
        expect(screen.getByText('Test')).toBeInTheDocument();
        expect(screen.getByText('Test message')).toBeInTheDocument();
        unmount();
      });
    });

    it('shows dismiss button when dismissible is true (default)', () => {
      render(
        <AlertBanner title="Alert" message="Message" variant="info" />
      );
      expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument();
    });

    it('does not show dismiss button when dismissible is false', () => {
      render(
        <AlertBanner title="Alert" message="Message" variant="info" dismissible={false} />
      );
      expect(screen.queryByRole('button', { name: /dismiss/i })).toBeNull();
    });
  });

  describe('QueueIndicator', () => {
    const queue = [
      { id: 'Q1', name: 'Anna Bell', waitMinutes: 12, priority: 'urgent' as const },
      { id: 'Q2', name: 'Marcus Lee', waitMinutes: 5, priority: 'standard' as const },
      { id: 'Q3', name: 'Critical Patient', waitMinutes: 1, priority: 'critical' as const },
    ];

    it('renders all queue items with correct priority', () => {
      renderWithProviders(<QueueIndicator queue={queue} />);
      expect(screen.getByText('Anna Bell')).toBeInTheDocument();
      expect(screen.getByText('Marcus Lee')).toBeInTheDocument();
      expect(screen.getByText('Critical Patient')).toBeInTheDocument();
      expect(screen.getByText('urgent')).toBeInTheDocument();
      expect(screen.getByText('standard')).toBeInTheDocument();
      expect(screen.getByText('critical')).toBeInTheDocument();
    });

    it('shows empty state when no queue items', () => {
      renderWithProviders(<QueueIndicator queue={[]} />);
      expect(screen.getByText('Queue is empty')).toBeInTheDocument();
    });
  });

  describe('Sparkline', () => {
    it('renders SVG with correct data points', () => {
      const { container } = render(
        <Sparkline data={[10, 20, 15, 25, 30]} color="#3b82f6" height={40} />
      );
      const svg = container.querySelector('svg');
      expect(svg).toBeTruthy();
      const polyline = container.querySelector('polyline');
      expect(polyline).toBeTruthy();
    });
  });
});
