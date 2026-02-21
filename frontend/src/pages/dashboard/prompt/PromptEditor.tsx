import React from 'react';
import { RefreshCw, Cpu, Terminal } from 'lucide-react';
import { usePrompt } from './usePrompt';

const PromptEditor: React.FC = () => {
    const {
        prompt,
        setPrompt,
        loading,
        status,
        fetchPrompt,
        savePrompt
    } = usePrompt();

    return (
        <div className="p-8 h-full flex flex-col space-y-6 animate-fade-in relative">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-sky-600/20 flex items-center justify-center text-sky-400 border border-sky-600/30">
                        <Terminal size={24} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">System Intelligence</h1>
                        <p className="text-gray-400 mt-1">Edit the core instructions that guide the AI's logic and behavior.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={fetchPrompt}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl glass-panel hover:bg-white/5 transition-all text-gray-400 border border-white/5"
                        disabled={loading}
                    >
                        <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                        <span className="font-medium text-sm">Refresh</span>
                    </button>
                    <button
                        onClick={savePrompt}
                        className="flex items-center gap-2 px-8 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 transition-all text-white font-bold shadow-lg shadow-sky-600/20"
                        disabled={loading}
                    >
                        {loading && prompt ? <RefreshCw size={20} className="animate-spin" /> : <RefreshCw size={20} />}
                        <span>Save Changes</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-br from-sky-500/20 to-blue-600/20 rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000"></div>
                <div className="relative h-full glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden">
                    <div className="flex items-center gap-3 px-6 py-4 border-b border-white/5 bg-white/5">
                        <Cpu size={16} className="text-sky-400" />
                        <span className="text-sm font-semibold text-gray-300 uppercase tracking-widest">Edit System Prompt</span>
                    </div>

                    {loading && !prompt ? (
                        <div className="flex-1 flex items-center justify-center">
                            <RefreshCw size={40} className="text-sky-600 animate-spin" />
                        </div>
                    ) : (
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="flex-1 bg-transparent p-8 text-sky-100 font-mono text-lg leading-relaxed focus:outline-none resize-none scroll-smooth custom-scrollbar cursor-text selection:bg-sky-500/30"
                            placeholder="System prompt loading..."
                            spellCheck={false}
                        />
                    )}
                </div>
            </div>

            {status && (
                <div className={`p-4 rounded-xl border animate-slide-up ${status.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                    }`}>
                    <div className="flex items-center gap-3 font-medium">
                        <div className={`w-2 h-2 rounded-full ${status.type === 'success' ? 'bg-emerald-400' : 'bg-rose-400'}`}></div>
                        {status.msg}
                    </div>
                </div>
            )}

            <div className="glass-panel p-4 rounded-xl border border-white/5 flex items-center gap-3 text-sm text-gray-500">
                <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
                    <Cpu size={14} />
                </div>
                Note: This prompt is the primary logic controller for the AI. It is managed by the system administrator.
            </div>
        </div>
    );
};

export default PromptEditor;
