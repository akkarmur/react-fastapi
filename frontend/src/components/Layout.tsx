import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Activity, Menu, X } from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
    const location = useLocation();
    const isActive = location.pathname === to;

    return (
        <Link
            to={to}
            className={clsx(
                "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors",
                isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
        >
            <Icon size={20} />
            <span className="font-medium">{label}</span>
        </Link>
    );
};

export const Layout = ({ children }: { children: React.ReactNode }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen bg-slate-50 relative">
            {/* Mobile Header */}
            <div className="lg:hidden absolute top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-20">
                <div className="flex items-center space-x-3 text-blue-600">
                    <Activity size={24} />
                    <span className="text-xl font-bold">LogDash</span>
                </div>
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600">
                    {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={clsx(
                "fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 flex flex-col shadow-xl shadow-slate-200/20 z-40 transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto",
                isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="p-8 border-b border-slate-100 hidden lg:block">
                    <div className="flex items-center space-x-3 text-blue-600">
                        <div className="p-2 bg-blue-50 rounded-xl">
                            <Activity size={28} />
                        </div>
                        <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">LogDash</span>
                    </div>
                </div>

                <div className="p-8 border-b border-slate-100 lg:hidden mt-16">
                    <div className="flex items-center space-x-3 text-blue-600">
                        <span className="text-xl font-bold text-slate-900">Menu</span>
                    </div>
                </div>

                <nav className="p-6 space-y-2 flex-1">
                    <div onClick={() => setIsSidebarOpen(false)}>
                        <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
                    </div>
                    <div onClick={() => setIsSidebarOpen(false)}>
                        <NavItem to="/logs" icon={FileText} label="Logs" />
                    </div>
                </nav>

                <div className="p-6 border-t border-slate-100">
                    <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl">
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold">A</div>
                        <div>
                            <p className="text-sm font-bold text-slate-900">Admin User</p>
                            <p className="text-xs text-slate-500">admin@example.com</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto pt-16 lg:pt-0">
                <div className="max-w-7xl mx-auto p-4 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
};
