import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface StatCardProps {
    label: string;
    value: number | string;
    icon: LucideIcon;
    color?: "blue" | "red" | "yellow" | "green";
}

export const StatCard = ({ label, value, icon: Icon, color = "blue" }: StatCardProps) => {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        red: "bg-red-50 text-red-600",
        yellow: "bg-yellow-50 text-yellow-600",
        green: "bg-green-50 text-green-600",
    };

    return (
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
                    <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
                </div>
                <div className={clsx("p-3 rounded-lg", colors[color])}>
                    <Icon size={24} />
                </div>
            </div>
        </div>
    );
};
