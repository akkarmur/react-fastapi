import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { LogStats, SourceStats } from '../types';
import { Activity, AlertOctagon, AlertTriangle, Info, Calendar } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { CustomDatePicker } from '../components/CustomDatePicker';
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar,
    Brush
} from 'recharts';
import { useMemo, useState } from 'react';
import { format, subHours, subDays, startOfMinute, startOfHour, startOfDay, addMinutes, addHours, addDays } from 'date-fns';

export const Dashboard = () => {
    const [timeRange, setTimeRange] = useState('24h');
    const [customRange, setCustomRange] = useState({
        start: format(subDays(new Date(), 7), "yyyy-MM-dd'T'HH:mm"),
        end: format(new Date(), "yyyy-MM-dd'T'HH:mm")
    });

    // Calculate dates based on range
    const { startDate, endDate, interval } = useMemo(() => {
        const now = new Date();
        if (timeRange === 'custom') {
            return {
                startDate: new Date(customRange.start),
                endDate: new Date(customRange.end),
                interval: 'hour' // Default to hour for custom
            };
        }

        switch (timeRange) {
            case '1h': return { startDate: subHours(now, 1), endDate: undefined, interval: 'minute' };
            case '6h': return { startDate: subHours(now, 6), endDate: undefined, interval: 'minute' };
            case '24h': return { startDate: subDays(now, 1), endDate: undefined, interval: 'hour' };
            case '7d': return { startDate: subDays(now, 7), endDate: undefined, interval: 'day' };
            default: return { startDate: subDays(now, 1), endDate: undefined, interval: 'hour' };
        }
    }, [timeRange, customRange]);

    const { data: stats, isLoading: isStatsLoading } = useQuery<LogStats[]>({
        queryKey: ['log-stats', timeRange, customRange],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (startDate) params.append('start_date', startDate.toISOString());
            if (endDate) params.append('end_date', endDate.toISOString());
            params.append('interval', interval);
            const { data } = await api.get('/logs/stats', { params });
            return data;
        },
        refetchInterval: 30000,
    });

    const { data: sourceStats, isLoading: isSourceLoading } = useQuery<SourceStats[]>({
        queryKey: ['source-stats', timeRange, customRange],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (startDate) params.append('start_date', startDate.toISOString());
            if (endDate) params.append('end_date', endDate.toISOString());
            const { data } = await api.get('/logs/stats/sources', { params });
            return data;
        },
        refetchInterval: 30000,
    });

    // Generate chart data ensuring precise time bucket alignment
    const chartData = useMemo(() => {
        if (!startDate || !interval) return [];

        // Helper: Strict date normalization to start of interval
        // This ensures backend aggregates (e.g. 10:00:00) match frontend keys even if iterDate has ms drift
        const normalizeDate = (date: Date | string) => {
            const d = new Date(date);
            if (interval === 'minute') return startOfMinute(d).getTime();
            if (interval === 'hour') return startOfHour(d).getTime();
            return startOfDay(d).getTime();
        };

        // 1. Group existing stats by normalized timestamp
        const groupedStats = new Map();
        stats?.forEach(stat => {
            const time = normalizeDate(stat.date);
            if (!groupedStats.has(time)) {
                groupedStats.set(time, { INFO: 0, WARNING: 0, ERROR: 0, CRITICAL: 0 });
            }
            const entry = groupedStats.get(time);
            entry[stat.severity] = stat.count;
        });

        // 2. Generate continuous timeline filling gaps with zeros
        const finalData = [];
        let iterDate = new Date(startDate);

        // Align generation start date to the beginning of the interval
        if (interval === 'minute') iterDate = startOfMinute(iterDate);
        else if (interval === 'hour') iterDate = startOfHour(iterDate);
        else iterDate = startOfDay(iterDate);

        const endDateObj = customRange.end ? new Date(customRange.end) : new Date();

        // Loop through the range to ensure every time bucket is represented
        let loopCount = 0;
        const maxLoops = 1500; // Safety brake
        while (iterDate <= endDateObj && loopCount < maxLoops) {
            const time = iterDate.getTime();

            // Attempt to retrieve stats for this specific bucket
            let counts = groupedStats.get(time);

            // Fill with zeros if no data exists for this time
            if (!counts) {
                counts = { INFO: 0, WARNING: 0, ERROR: 0, CRITICAL: 0 };
            }

            finalData.push({
                date: interval === 'minute' ? format(iterDate, 'HH:mm') :
                    interval === 'hour' ? format(iterDate, 'MM/dd HH:mm') :
                        format(iterDate, 'MM/dd'),
                fullDate: iterDate.toISOString(), // Useful for debugging timezone alignment
                ...counts
            });

            // Increment to next bucket
            if (interval === 'minute') iterDate = addMinutes(iterDate, 1);
            else if (interval === 'hour') iterDate = addHours(iterDate, 1);
            else iterDate = addDays(iterDate, 1);

            loopCount++;
        }

        return finalData;
    }, [stats, startDate, interval, customRange]);

    const totals = useMemo(() => {
        if (!stats) return { total: 0, info: 0, warning: 0, error: 0, critical: 0 };
        return stats.reduce((acc, curr) => {
            acc.total += curr.count;
            if (curr.severity === 'INFO') acc.info += curr.count;
            if (curr.severity === 'WARNING') acc.warning += curr.count;
            if (curr.severity === 'ERROR') acc.error += curr.count;
            if (curr.severity === 'CRITICAL') acc.critical += curr.count;
            return acc;
        }, { total: 0, info: 0, warning: 0, error: 0, critical: 0 });
    }, [stats]);

    const isLoading = isStatsLoading || isSourceLoading;

    if (isLoading) return <div className="p-8 text-center text-slate-500">Loading dashboard metrics...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                        Dashboard Overview
                    </h1>
                    <p className="text-slate-500 mt-1">Real-time system insights and metrics</p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex bg-slate-100 rounded-lg p-1">
                        {['1h', '6h', '24h', '7d', 'custom'].map((range) => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range)}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${timeRange === range
                                    ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                                    }`}
                            >
                                {range === 'custom' ? 'Custom' : range}
                            </button>
                        ))}
                    </div>

                    {timeRange === 'custom' && (
                        <div className="flex items-center gap-2 animate-in slide-in-from-right-2 fade-in duration-300">
                            <div className="flex items-center gap-3 animate-in slide-in-from-right-2 fade-in duration-300">
                                <CustomDatePicker
                                    label="FROM"
                                    selected={new Date(customRange.start)}
                                    onChange={(date) => {
                                        const dateStr = format(date, "yyyy-MM-dd'T'HH:mm");
                                        const endStr = customRange.end;
                                        if (dateStr > endStr) return; // Basic validation
                                        setCustomRange(prev => ({ ...prev, start: dateStr }));
                                    }}
                                    maxDate={new Date(customRange.end)}
                                    startDate={new Date(customRange.start)}
                                    endDate={new Date(customRange.end)}
                                    selectsStart
                                />

                                <span className="text-slate-300 font-medium">to</span>

                                <CustomDatePicker
                                    label="TO"
                                    selected={new Date(customRange.end)}
                                    onChange={(date) => {
                                        const dateStr = format(date, "yyyy-MM-dd'T'HH:mm");
                                        const startStr = customRange.start;
                                        if (dateStr < startStr) return;
                                        setCustomRange(prev => ({ ...prev, end: dateStr }));
                                    }}
                                    minDate={new Date(customRange.start)}
                                    maxDate={new Date()} // Can't go future of now? Or just future? Use now.
                                    startDate={new Date(customRange.start)}
                                    endDate={new Date(customRange.end)}
                                    selectsEnd
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="Total Logs" value={totals.total} icon={Activity} />
                <StatCard label="Infos" value={totals.info} icon={Info} color="blue" />
                <StatCard label="Warnings" value={totals.warning} icon={AlertTriangle} color="yellow" />
                <StatCard label="Errors & Critical" value={totals.error + totals.critical} icon={AlertOctagon} color="red" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-slate-900">Log Volume Trends</h3>
                        <div className="flex space-x-2">
                            <span className="flex items-center text-xs font-medium text-slate-500"><div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>Info</span>
                            <span className="flex items-center text-xs font-medium text-slate-500"><div className="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>Warning</span>
                            <span className="flex items-center text-xs font-medium text-slate-500"><div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div>Error</span>
                        </div>
                    </div>

                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorInfo" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorError" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} dy={10} minTickGap={30} />
                                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} dx={-10} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 15px -5px rgba(0, 0, 0, 0.1)' }}
                                    itemStyle={{ fontSize: '12px', fontWeight: 600 }}
                                />
                                <Area type="monotone" dataKey="INFO" stackId="1" stroke="#3B82F6" fill="url(#colorInfo)" strokeWidth={2} />
                                <Area type="monotone" dataKey="WARNING" stackId="1" stroke="#EAB308" fill="#EAB308" fillOpacity={0.1} strokeWidth={2} />
                                <Area type="monotone" dataKey="ERROR" stackId="1" stroke="#EF4444" fill="url(#colorError)" strokeWidth={2} />
                                <Area type="monotone" dataKey="CRITICAL" stackId="1" stroke="#991B1B" fill="#991B1B" fillOpacity={0.1} strokeWidth={2} />
                                <Brush dataKey="date" height={30} stroke="#cbd5e1" fill="#f8fafc" tickFormatter={() => ''} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Sources Chart */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50">
                    <h3 className="text-lg font-bold text-slate-900 mb-6">Top Sources</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={sourceStats} margin={{ left: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                                <XAxis type="number" stroke="#94A3B8" fontSize={11} hide />
                                <YAxis dataKey="source" type="category" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} width={80} />
                                <Tooltip
                                    cursor={{ fill: '#F1F5F9' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};
