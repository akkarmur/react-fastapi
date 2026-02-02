import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { Log, LogCreate, LogSeverity, LogUpdate } from '../types';
import { format } from 'date-fns';
import { Search, Plus, Filter, Trash2, Edit2, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import clsx from 'clsx';
import { Modal } from '../components/Modal';
import { LogForm } from '../components/LogForm';

export const LogsList = () => {
    const queryClient = useQueryClient();
    const [page, setPage] = useState(0);
    const [limit] = useState(10);

    // Filters
    const [search, setSearch] = useState('');
    const [severity, setSeverity] = useState<LogSeverity | ''>('');
    const [source, setSource] = useState('');

    // Sorting
    const [sortBy, setSortBy] = useState<string>('timestamp');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // Modals state
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingLog, setEditingLog] = useState<Log | null>(null);
    const [deletingLog, setDeletingLog] = useState<Log | null>(null); // Added deletingLog state

    // Fetch Logs
    const { data: logs, isLoading, isPlaceholderData } = useQuery<Log[]>({
        queryKey: ['logs', page, limit, search, severity, source, sortBy, sortOrder],
        queryFn: async () => {
            const params = new URLSearchParams();
            params.append('skip', (page * limit).toString());
            params.append('limit', limit.toString());
            if (search) params.append('search', search);
            if (severity) params.append('severity', severity);
            if (source) params.append('source', source);
            params.append('sort_by', sortBy);
            params.append('sort_order', sortOrder);

            const { data } = await api.get('/logs', { params });
            return data;
        },
        placeholderData: (previousData) => previousData,
    });

    // Mutations
    const createMutation = useMutation({
        mutationFn: (newLog: LogCreate) => api.post('/logs', newLog),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['logs'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            setIsCreateOpen(false);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: LogUpdate }) => api.put(`/logs/${id}`, data), // Changed LogCreate to LogUpdate
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['logs'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            setEditingLog(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => api.delete(`/logs/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['logs'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            setDeletingLog(null); // Added to close delete modal
        },
    });

    const handleSort = (field: string) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setSortOrder('desc');
        }
    };

    const SortIcon = ({ field }: { field: string }) => {
        if (sortBy !== field) return <ArrowUpDown size={14} className="opacity-30" />;
        return sortOrder === 'asc' ? <ArrowUp size={14} className="text-blue-600" /> : <ArrowDown size={14} className="text-blue-600" />;
    };

    const severityColors = {
        INFO: "bg-blue-100 text-blue-700",
        WARNING: "bg-yellow-100 text-yellow-700",
        ERROR: "bg-red-100 text-red-700",
        CRITICAL: "bg-red-800 text-white",
    };

    return (
        <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">System Logs</h1>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                    <Plus size={18} />
                    <span>Add Log</span>
                </button>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-2.5 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search messages..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <div className="flex gap-4">
                        <select
                            value={severity}
                            onChange={(e) => { setSeverity(e.target.value as LogSeverity); setPage(0); }}
                            className="px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                        >
                            <option value="">All Severities</option>
                            {Object.values(LogSeverity).map(sev => (
                                <option key={sev} value={sev}>{sev}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="Filter Source"
                            value={source}
                            onChange={(e) => { setSource(e.target.value); setPage(0); }}
                            className="px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
                                <th
                                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                                    onClick={() => handleSort('timestamp')}
                                >
                                    <div className="flex items-center space-x-2">
                                        <span>Timestamp</span>
                                        <SortIcon field="timestamp" />
                                    </div>
                                </th>
                                <th
                                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                                    onClick={() => handleSort('severity')}
                                >
                                    <div className="flex items-center space-x-2">
                                        <span>Severity</span>
                                        <SortIcon field="severity" />
                                    </div>
                                </th>
                                <th
                                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                                    onClick={() => handleSort('source')}
                                >
                                    <div className="flex items-center space-x-2">
                                        <span>Source</span>
                                        <SortIcon field="source" />
                                    </div>
                                </th>
                                <th className="px-6 py-4 w-full">Message</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr><td colSpan={5} className="text-center py-12 text-slate-500">Loading logs...</td></tr>
                            ) : logs?.length === 0 ? (
                                <tr><td colSpan={5} className="text-center py-12 text-slate-500">No logs found</td></tr>
                            ) : (
                                logs?.map((log) => (
                                    <tr
                                        key={log.id}
                                        onClick={() => setEditingLog(log)}
                                        className="group hover:bg-slate-50/80 transition-all duration-200 cursor-pointer"
                                    >
                                        <td className="px-6 py-4 text-slate-500 whitespace-nowrap text-xs font-mono">
                                            {format(new Date(log.timestamp.endsWith('Z') ? log.timestamp : log.timestamp + 'Z'), 'MMM dd HH:mm:ss')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                "px-3 py-1 rounded-full text-xs font-bold border shadow-sm inline-flex items-center justify-center min-w-[80px]",
                                                severityColors[log.severity].replace("bg-", "bg-opacity-10 border-")
                                            )}>
                                                {log.severity.charAt(0) + log.severity.slice(1).toLowerCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="max-w-[150px] truncate" title={log.source}>
                                                <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium border border-slate-200 inline-block truncate w-full text-center">
                                                    {log.source}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-700 text-sm font-medium leading-relaxed max-w-xl truncate" title={log.message}>
                                            {log.message}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end space-x-1 opacity-100 transition-all">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setEditingLog(log); }}
                                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setDeletingLog(log); }}
                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm text-slate-500">Page {page + 1}</span>
                    <div className="flex space-x-2">
                        <button
                            onClick={() => setPage(p => Math.max(0, p - 1))}
                            disabled={page === 0}
                            className="p-2 border border-slate-200 rounded-lg disabled:opacity-50 hover:bg-slate-50"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            onClick={() => setPage(p => p + 1)}
                            disabled={!logs || logs.length < limit}
                            className="p-2 border border-slate-200 rounded-lg disabled:opacity-50 hover:bg-slate-50"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Log">
                <LogForm
                    onSubmit={(data) => createMutation.mutate(data)}
                    onCancel={() => setIsCreateOpen(false)}
                    isLoading={createMutation.isPending}
                />
            </Modal>

            {/* Edit Modal */}
            <Modal isOpen={!!editingLog} onClose={() => setEditingLog(null)} title="Edit Log">
                {editingLog && (
                    <LogForm
                        initialData={editingLog}
                        onSubmit={(data) => updateMutation.mutate({ id: editingLog.id, data })}
                        onCancel={() => setEditingLog(null)}
                        isLoading={updateMutation.isPending}
                    />
                )}
            </Modal>

            {/* Delete Modal */}
            <Modal isOpen={!!deletingLog} onClose={() => setDeletingLog(null)} title="Delete Log">
                <div className="space-y-6">
                    <p className="text-slate-600">
                        Are you sure you want to delete this log? <br />
                        <span className="text-sm text-slate-400">This action cannot be undone.</span>
                    </p>
                    <div className="flex justify-end space-x-3">
                        <button
                            onClick={() => setDeletingLog(null)}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => { if (deletingLog) deleteMutation.mutate(deletingLog.id) }}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium shadow-lg shadow-red-200"
                        >
                            {deleteMutation.isPending ? 'Deleting...' : 'Delete Log'}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
