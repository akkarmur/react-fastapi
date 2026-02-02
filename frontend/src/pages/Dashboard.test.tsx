import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Dashboard } from '../pages/Dashboard';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock child components that might need complex context or data
vi.mock('../components/StatCard', () => ({
    StatCard: ({ label, value }: any) => <div data-testid="stat-card">{label}: {value}</div>
}));

vi.mock('recharts', () => {
    const ResponsiveContainer = ({ children }: any) => <div>{children}</div>;
    const AreaChart = () => <div>AreaChart</div>;
    const BarChart = () => <div>BarChart</div>;
    const XAxis = () => null;
    const YAxis = () => null;
    const CartesianGrid = () => null;
    const Tooltip = () => null;
    const Area = () => null;
    const Bar = () => null;
    const Brush = () => null;
    return { ResponsiveContainer, AreaChart, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, Area, Bar, Brush };
});

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: false,
        },
    },
});

vi.mock('../api', () => ({
    api: {
        get: vi.fn(() => Promise.resolve({ data: [] }))
    }
}));

describe('Dashboard Component', () => {
    it('renders the dashboard title', async () => {
        render(
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <Dashboard />
                </BrowserRouter>
            </QueryClientProvider>
        );
        expect(await screen.findByText('Dashboard Overview')).toBeInTheDocument();
    });

    it('renders stat cards (mocked)', async () => {
        render(
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <Dashboard />
                </BrowserRouter>
            </QueryClientProvider>
        );
        // Wait for loading to finish and content to appear
        // Wait for loading to finish
        const cards = await screen.findAllByTestId('stat-card');
        expect(cards.length).toBeGreaterThan(0);
        expect(cards[0]).toHaveTextContent('Total Logs');
    });
});
