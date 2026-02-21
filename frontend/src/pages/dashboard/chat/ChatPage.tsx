import React, { useState, useRef, useEffect } from 'react';
import { useChat } from './useChat';
import { Send, User, Bot, Loader2, Mic, MicOff, Radio, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Message, OrderItem } from '../../../../types';
import LiveVoiceAssistant from '../../../components/LiveVoiceAssistant';

const TypewriterText: React.FC<{ text: string; immediateWords?: number; durationMs?: number }> = ({ text, immediateWords = 1, durationMs }) => {
    const [display, setDisplay] = useState('');

    useEffect(() => {
        const words = text.split(' ');
        const prefix = words.slice(0, immediateWords).join(' ');
        const rest = words.slice(immediateWords).join(' ');
        const fullPrefix = prefix ? `${prefix} ` : '';
        let index = 0;
        setDisplay(fullPrefix);

        if (!rest) return;

        const perCharMs = durationMs ? Math.max(10, Math.floor(durationMs / rest.length)) : 20;
        const interval = setInterval(() => {
            index += 1;
            setDisplay(fullPrefix + rest.slice(0, index));
            if (index >= rest.length) {
                clearInterval(interval);
            }
        }, perCharMs);

        return () => clearInterval(interval);
    }, [text, immediateWords, durationMs]);

    return <span>{display}</span>;
};

const OrderOverlay = ({ items }: { items: OrderItem[] }) => {
    if (items.length === 0) return null;
    const total = items.reduce((acc, item) => acc + ((item.price || 0) * item.quantity), 0);
    return (
        <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            className="fixed right-8 top-32 w-72 glass-panel p-6 shadow-2xl border-sky-500/30 bg-black/60 backdrop-blur-xl z-10 hidden lg:block"
        >
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <ShoppingBag size={18} className="text-sky-400" />
                    <h3 className="text-sm font-bold text-sky-100 uppercase tracking-wider">Live Order</h3>
                </div>
                <span className="text-[10px] bg-sky-500/20 text-sky-400 px-2 py-0.5 rounded-full font-bold">
                    {items.length} {items.length === 1 ? 'Item' : 'Items'}
                </span>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                    {items.map((item) => (
                        <motion.div key={item.name} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm font-medium text-white">{item.name}</p>
                                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                                </div>
                                <p className="text-sm font-bold text-sky-400">Rs {(item.price || 0) * item.quantity}</p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center">
                <span className="text-xs text-gray-400 uppercase font-bold tracking-widest">Grand Total</span>
                <span className="text-lg font-black text-sky-400 tracking-tighter">Rs {total}</span>
            </div>
        </motion.div>
    );
};

const OrderOverlayMobile = ({ items }: { items: OrderItem[] }) => {
    if (items.length === 0) return null;
    const total = items.reduce((acc, item) => acc + ((item.price || 0) * item.quantity), 0);
    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 glass-panel border-sky-500/30 bg-sky-500/5">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <ShoppingBag size={16} className="text-sky-400" />
                    <span className="text-xs font-bold text-sky-100 uppercase">Live Order Summary</span>
                </div>
                <span className="text-xs font-black text-sky-400">Rs {total}</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                {items.map(item => (
                    <div key={item.name} className="px-3 py-1 bg-white/5 rounded-lg border border-white/10 flex-shrink-0">
                        <p className="text-[10px] text-white whitespace-nowrap">{item.name} x {item.quantity}</p>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

const ChatPage: React.FC = () => {
    const sessionId = React.useMemo(() => `session-${Math.random().toString(36).substring(2, 9)}`, []);
    const { state, sendMessage, isRecording, startStreaming } = useChat(sessionId);
    const [input, setInput] = useState<string>('');
    const [isLiveVoiceOpen, setIsLiveVoiceOpen] = useState(false);

    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [state.messages]);

    const handleSend = (): void => {
        if (input.trim()) {
            sendMessage(input);
            setInput('');
        }
    };

    return (
        <div className="flex flex-col h-screen max-w-4xl mx-auto p-4 md:p-6">
            <header className="mb-8 animate-fade-in flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold gradient-text">AI Assistant</h1>
                    <p className="text-gray-400 mt-2">Speak or type your order & complaints.</p>
                </div>
                {isRecording && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-2 text-cyan-500 font-medium"
                    >
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                        </span>
                        Listening...
                    </motion.div>
                )}
                <button
                    onClick={() => {
                        console.log('[UI] Live Voice button clicked');
                        setIsLiveVoiceOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/30 rounded-xl text-sky-400 transition-all"
                >
                    <Radio size={18} className="animate-pulse" />
                    <span>Live Voice</span>
                </button>
            </header>

            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto space-y-6 mb-6 p-4 glass-panel scroll-smooth"
            >
                <AnimatePresence>
                    {state.messages.map((msg: Message) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`flex max-w-[80%] items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                <div className={`p-2 rounded-full ${msg.role === 'user' ? 'bg-sky-600' : 'bg-blue-600'}`}>
                                    {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                                </div>
                                <div className={`p-4 rounded-2xl shadow-lg border ${msg.role === 'user'
                                    ? 'bg-sky-600/20 border-sky-500/30 rounded-tr-none'
                                    : 'bg-white/5 border-white/10 rounded-tl-none'
                                    }`}>
                                    <p className="leading-relaxed">
                                        {msg.role === 'assistant' ? (
                                            <TypewriterText text={msg.content} immediateWords={1} durationMs={msg.typing_duration_ms} />
                                        ) : (
                                            msg.content
                                        )}
                                    </p>
                                    <span className="text-[10px] text-gray-400 mt-2 block">
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {state.is_loading && (
                    <div className="flex justify-start">
                        <div className="glass-panel p-4 flex items-center gap-2">
                            <Loader2 className="animate-spin text-sky-500" size={18} />
                            <span className="text-sm text-gray-400">AI is thinking...</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="relative group animate-fade-in flex gap-3">
                <div className="relative flex-1">
                    <input
                        type="text"
                        value={input}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleSend()}
                        placeholder="Type or speak your wish..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 pr-16 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all outline-none"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || state.is_loading}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-sky-600 rounded-xl hover:bg-sky-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-sky-500/20"
                    >
                        <Send size={20} />
                    </button>
                </div>

                <button
                    onClick={startStreaming}
                    disabled={state.is_loading || isRecording}
                    className={`p-5 rounded-2xl border transition-all ${isRecording
                        ? 'bg-cyan-600/20 border-cyan-500 text-cyan-500'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-400 hover:text-white'
                        }`}
                >
                    {isRecording ? <MicOff size={24} /> : <Mic size={24} />}
                </button>
            </div>

            {isLiveVoiceOpen && (
                <LiveVoiceAssistant onClose={() => setIsLiveVoiceOpen(false)} />
            )}

            <OrderOverlay items={state.order_items || []} />
            <div className="lg:hidden mt-4">
                <OrderOverlayMobile items={state.order_items || []} />
            </div>
        </div>

    );
};

export default ChatPage;
