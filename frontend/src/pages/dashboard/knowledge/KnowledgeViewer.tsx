import React from 'react';
import { RefreshCw, BookOpen, Info } from 'lucide-react';
import { useKnowledge } from './useKnowledge';

const KnowledgeViewer: React.FC = () => {
    const {
        knowledge,
        setKnowledge,
        loading,
        status,
        fetchKnowledge,
        saveKnowledge
    } = useKnowledge();

    return (
        <div className="p-8 h-full flex flex-col space-y-6 animate-fade-in relative">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#03A9F4]/20 flex items-center justify-center text-[#03A9F4] border border-[#03A9F4]/30">
                        <BookOpen size={24} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Knowledge Base</h1>
                        <p className="text-gray-400 mt-1">Edit information and policies that the AI uses to answer user queries.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={fetchKnowledge}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl glass-panel hover:bg-white/5 transition-all text-gray-400 border border-white/5"
                        disabled={loading}
                    >
                        <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                        <span className="font-medium text-sm">Refresh</span>
                    </button>
                    <button
                        onClick={saveKnowledge}
                        className="flex items-center gap-2 px-8 py-3 rounded-xl bg-[#03A9F4] hover:bg-[#03A9F4]/80 transition-all text-white font-bold shadow-lg shadow-[#03A9F4]/20"
                        disabled={loading}
                    >
                        {loading && knowledge ? <RefreshCw size={20} className="animate-spin" /> : <RefreshCw size={20} />}
                        <span>Save Knowledge</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-br from-[#03A9F4]/20 to-[#0288D1]/20 rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000"></div>
                <div className="relative h-full glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden">
                    <div className="flex items-center gap-3 px-6 py-4 border-b border-white/5 bg-white/5">
                        <Info size={16} className="text-[#03A9F4]" />
                        <span className="text-sm font-semibold text-gray-300 uppercase tracking-widest">Edit Knowledge Data</span>
                    </div>

                    {loading && !knowledge ? (
                        <div className="flex-1 flex items-center justify-center">
                            <RefreshCw size={40} className="text-[#03A9F4] animate-spin" />
                        </div>
                    ) : (
                        <textarea
                            value={knowledge}
                            onChange={(e) => setKnowledge(e.target.value)}
                            className="flex-1 bg-transparent p-8 text-sky-50 font-sans text-lg leading-relaxed focus:outline-none resize-none scroll-smooth custom-scrollbar cursor-text selection:bg-[#03A9F4]/30 whitespace-pre-wrap"
                            placeholder="Knowledge base loading..."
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
                <div className="p-2 rounded-lg bg-[#03A9F4]/10 text-[#03A9F4]">
                    <BookOpen size={14} />
                </div>
                Note: This information is used by the AI to answer general questions about the restaurant, owner, and policies.
            </div>
        </div>
    );
};

export default KnowledgeViewer;
