import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageSquare, ShoppingBag, LogOut, Terminal, BookOpen, Settings, Store, Mic, Brain } from 'lucide-react';

const SidebarComponent: React.FC = () => {
    const location = useLocation();

    const menuItems = [
        { path: '/dashboard/chat', icon: <MessageSquare size={20} />, label: 'AI Chat' },
        { path: '/dashboard/cart', icon: <ShoppingBag size={20} />, label: 'Dashboard' },
        { path: '/dashboard/prompt', icon: <Terminal size={20} />, label: 'Prompt' },
        { path: '/dashboard/knowledge', icon: <BookOpen size={20} />, label: 'Knowledge' },
        { path: '/dashboard/settings/menu', icon: <Settings size={20} />, label: 'Menu Editor' },
        { path: '/dashboard/settings/profile', icon: <Store size={20} />, label: 'Profile' },
        { path: '/dashboard/settings/voice', icon: <Mic size={20} />, label: 'Voice' },
        { path: '/dashboard/settings/ai', icon: <Brain size={20} />, label: 'AI Brain' }
    ];

    return (
        <aside className="w-64 h-screen glass-panel rounded-none border-y-0 border-l-0 flex flex-col p-6 space-y-8 animate-fade-in shadow-xl shadow-black/20">
            <div className="flex items-center gap-3 px-2">
                <div className="w-10 h-10 bg-gradient-to-br from-sky-400 to-blue-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-sky-500/30">
                    A
                </div>
                <span className="text-xl font-bold tracking-tight text-white font-outfit">AI Order</span>
            </div>

            <nav className="flex-1 space-y-2">
                {menuItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-3 p-4 rounded-xl transition-all duration-300 ${location.pathname === item.path
                            ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30 scale-[1.02]'
                            : 'text-gray-400 hover:bg-white/5 hover:text-white hover:translate-x-1'
                            }`}
                    >
                        {item.icon}
                        <span className="font-medium">{item.label}</span>
                    </Link>
                ))}
            </nav>

            <button
                onClick={() => window.location.href = '/auth/login'}
                className="flex items-center gap-3 p-4 text-gray-400 hover:text-rose-400 transition-colors w-full border-t border-white/5 pt-6 group"
            >
                <LogOut size={20} />
                <span className="font-medium">Logout</span>
            </button>
        </aside>
    );
};

interface SidebarProps {
    children: React.ReactNode;
}

const Sidebar: React.FC<SidebarProps> = ({ children }) => {
    return (
        <div className="flex h-screen bg-[#020617] text-slate-100 overflow-hidden">
            <SidebarComponent />
            <main className="flex-1 overflow-hidden relative">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-sky-600/10 blur-[120px] rounded-full pointer-events-none" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-600/10 blur-[120px] rounded-full pointer-events-none" />

                <div className="relative h-full overflow-y-auto custom-scrollbar">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Sidebar;
