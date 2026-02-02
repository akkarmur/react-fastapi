import { useForm } from 'react-hook-form';
import { LogCreate, LogSeverity, Log } from '../types';
import { useEffect } from 'react';

interface LogFormProps {
    initialData?: Log;
    onSubmit: (data: LogCreate) => void;
    onCancel: () => void;
    isLoading?: boolean;
}

export const LogForm = ({ initialData, onSubmit, onCancel, isLoading }: LogFormProps) => {
    const { register, handleSubmit, reset } = useForm<LogCreate>({
        defaultValues: {
            message: '',
            source: '',
            severity: LogSeverity.INFO,
            ...initialData
        }
    });

    useEffect(() => {
        if (initialData) {
            reset({
                message: initialData.message,
                source: initialData.source,
                severity: initialData.severity,
            });
        } else {
            reset({
                message: '',
                source: '',
                severity: LogSeverity.INFO,
            });
        }
    }, [initialData, reset]);

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                <textarea
                    {...register('message', { required: true })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    rows={3}
                    placeholder="Log message..."
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Source</label>
                    <input
                        {...register('source', { required: true })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        placeholder="e.g. auth-service"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Severity</label>
                    <select
                        {...register('severity', { required: true })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                    >
                        {Object.values(LogSeverity).map((sev) => (
                            <option key={sev} value={sev}>{sev}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                    {isLoading ? 'Saving...' : (initialData ? 'Update Log' : 'Create Log')}
                </button>
            </div>
        </form>
    );
};
