import React, { useState, useEffect, useRef } from 'react';
import {
    LiveKitRoom,
    VoiceAssistantControlBar,
    useVoiceAssistant,
    BarVisualizer,
    useTranscriptions,
    useRoomContext,
    useTracks,
    RoomAudioRenderer,
} from '@livekit/components-react';
import { Track, RoomEvent, LocalTrackPublication, Room, ConnectionState, Participant } from 'livekit-client';
import { X, ShoppingBag, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { VoiceSettings } from '../pages/dashboard/settings/voice/useVoiceSettings';

interface LiveVoiceAssistantProps {
    onClose: () => void;
}



const TranscriptionLogger = () => {
    const transcriptions = useTranscriptions();

    useEffect(() => {
        const lastTranscription = transcriptions[transcriptions.length - 1];
        if (lastTranscription) {
            console.log(`[Transcription] ${lastTranscription.participantInfo?.identity || 'Unknown'}: ${lastTranscription.text}`);
        }
    }, [transcriptions]);

    return null;
};

const sendGreet = (room: Room | null) => {
    if (!room) return;

    try {
        room.localParticipant.publishData(
            new TextEncoder().encode('greet'),
            { reliable: true },
        );
        console.log('[LiveVoice] Sent auto-greet data message');
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('[LiveVoice] Failed to send auto-greet message:', message);
    }
};

const AutoGreet = () => {
    const room = useRoomContext();
    const lastTrackSidRef = useRef<string | null>(null);
    const greetedRef = useRef(false);

    useEffect(() => {
        if (!room) return;

        const triggerGreet = () => {
            if (greetedRef.current) return;
            greetedRef.current = true;
            console.log('[LiveVoice] Auto-greet scheduled in 1s...');
            setTimeout(() => {
                sendGreet(room);
            }, 1000);
        };

        const onConnected = () => {
            console.log('[LiveVoice] Room connected, triggering auto-greet...');
            triggerGreet();
        };
        const onDisconnected = () => {
            greetedRef.current = false;
        };

        if (room.state === ConnectionState.Connected) {
            triggerGreet();
        }

        const onLocalTrackPublished = (publication: LocalTrackPublication) => {
            if (publication.source !== Track.Source.Microphone) return;

            if (publication.trackSid && publication.trackSid === lastTrackSidRef.current) return;

            lastTrackSidRef.current = publication.trackSid || null;
            console.log('[LiveVoice] Mic enabled, triggering auto-greet...');
            triggerGreet();
        };

        room.on(RoomEvent.Connected, onConnected);
        room.on(RoomEvent.Reconnected, onConnected);
        room.on(RoomEvent.Disconnected, onDisconnected);
        room.on(RoomEvent.LocalTrackPublished, onLocalTrackPublished);
        return () => {
            room.off(RoomEvent.Connected, onConnected);
            room.off(RoomEvent.Reconnected, onConnected);
            room.off(RoomEvent.Disconnected, onDisconnected);
            room.off(RoomEvent.LocalTrackPublished, onLocalTrackPublished);
        };
    }, [room]);

    return null;
};





const ChatLog = () => {
    const transcriptions = useTranscriptions();
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [transcriptions]);

    return (
        <div
            ref={scrollRef}
            className="w-full h-48 overflow-y-auto mb-4 space-y-3 p-4 glass-panel scroll-smooth bg-black/20"
        >
            {transcriptions.length === 0 ? (
                <p className="text-center text-gray-500 text-sm mt-16 italic">Conversation will appear here...</p>
            ) : (
                transcriptions.map((t, i) => (
                    <div
                        key={i}
                        className={`flex flex-col ${t.participantInfo?.identity?.includes('User') ? 'items-end' : 'items-start'}`}
                    >
                        <div className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm border ${t.participantInfo?.identity?.includes('User')
                            ? 'bg-sky-500/20 border-sky-500/30 rounded-tr-none text-sky-100'
                            : 'bg-white/5 border-white/10 rounded-tl-none text-gray-200'
                            }`}>
                            <p className="leading-relaxed">{t.text}</p>
                        </div>
                        <span className="text-[9px] text-gray-500 mt-1 px-1 capitalize">
                            {t.participantInfo?.identity?.includes('User') ? 'You' : 'AI Assistant'}
                        </span>
                    </div>
                ))
            )}
        </div>
    );
};

const ParticipantList = () => {
    const room = useRoomContext();
    const [participants, setParticipants] = useState<string[]>([]);

    useEffect(() => {
        if (!room) return;
        const updateParticipants = () => {
            const list = Array.from(room.remoteParticipants.values()).map(p => p.identity);
            console.log('[LiveVoice] Remote Participants:', list);
            setParticipants(list);
        };

        room.on(RoomEvent.ParticipantConnected, updateParticipants);
        room.on(RoomEvent.ParticipantDisconnected, updateParticipants);
        updateParticipants();

        return () => {
            room.off(RoomEvent.ParticipantConnected, updateParticipants);
            room.off(RoomEvent.ParticipantDisconnected, updateParticipants);
        };
    }, [room]);

    return (
        <div className="text-[10px] text-gray-500 mt-2">
            Participants: {room?.localParticipant.identity} (You), {participants.join(', ') || 'Waiting for Agent...'}
        </div>
    );
};

const RoomMonitor = () => {
    const { agent, state } = useVoiceAssistant();
    const transcriptions = useTranscriptions();
    const room = useRoomContext();

    useEffect(() => {
        console.log('[LiveVoice] Current Connection State:', room?.state);
        if (agent) console.log('[LiveVoice] Agent is PRESENT in room:', agent.identity);

        const interval = setInterval(() => {
            if (room) {
                console.log(`[LiveVoice] Heartbeat - Room: ${room.name}, State: ${room.state}, Remote Participants: ${room.remoteParticipants.size}`);
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [room, agent]);

    return null;
};

interface OrderItem {
    name: string;
    price: number;
    quantity: number;
}

const isOrderItem = (value: unknown): value is OrderItem => {
    if (!value || typeof value !== 'object') return false;
    const item = value as Record<string, unknown>;
    return typeof item.name === 'string'
        && typeof item.price === 'number'
        && typeof item.quantity === 'number';
};

type OrderUpdatePayload = {
    type: 'order_update';
    items: OrderItem[];
};

const isOrderUpdatePayload = (value: unknown): value is OrderUpdatePayload => {
    if (!value || typeof value !== 'object') return false;
    const payload = value as Record<string, unknown>;
    if (payload.type !== 'order_update' || !Array.isArray(payload.items)) return false;
    return payload.items.every(isOrderItem);
};

const OrderOverlay = ({ items }: { items: OrderItem[] }) => {
    if (items.length === 0) return null;

    const total = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            className="absolute -right-72 top-0 w-64 glass-panel p-5 shadow-2xl border-sky-500/30 bg-black/60 backdrop-blur-xl z-20 hidden lg:block"
        >
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <ShoppingBag size={18} className="text-sky-400" />
                    <h3 className="text-sm font-bold text-sky-100 uppercase tracking-wider">Your Order</h3>
                </div>
                <span className="text-[10px] bg-sky-500/20 text-sky-400 px-2 py-0.5 rounded-full font-bold">
                    {items.length} {items.length === 1 ? 'Item' : 'Items'}
                </span>
            </div>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                <AnimatePresence initial={false}>
                    {items.map((item) => (
                        <motion.div
                            key={item.name}
                            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginBottom: 12 }}
                            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-xs font-semibold text-white">{item.name}</p>
                                    <p className="text-[10px] text-gray-400">Qty: {item.quantity} × Rs {item.price}</p>
                                </div>
                                <span className="text-xs font-bold text-sky-400">
                                    Rs {item.price * item.quantity}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-wider text-gray-500 font-black">Total Amount</span>
                <span className="text-base font-black text-sky-400">Rs {total}</span>
            </div>
        </motion.div>
    );
};

// Mobile Version for smaller screens
const OrderOverlayMobile = ({ items }: { items: OrderItem[] }) => {
    if (items.length === 0) return null;

    const total = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full glass-panel p-4 mt-4 border-sky-500/20 lg:hidden"
        >
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                    <ShoppingBag size={14} className="text-sky-400" />
                    <span className="text-xs font-bold text-sky-100 italic">Live Order Summary</span>
                </div>
                <span className="text-xs font-black text-sky-400">Rs {total}</span>
            </div>
            <div className="flex gap-2 overflow-x-auto py-1 no-scrollbar">
                {items.map((item) => (
                    <div key={item.name} className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 flex-shrink-0">
                        <p className="text-[10px] font-bold text-white line-clamp-1">{item.name}</p>
                        <p className="text-[8px] text-gray-400 text-right">x{item.quantity}</p>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

const OrderDataListener = ({ onOrderUpdate }: { onOrderUpdate: (items: OrderItem[]) => void }) => {
    const room = useRoomContext();

    useEffect(() => {
        if (!room) return;
        const handleData = (payload: Uint8Array, participant?: Participant) => {
            try {
                const str = new TextDecoder().decode(payload);
                const data = JSON.parse(str) as unknown;
                console.log('[LiveVoice] Data Received:', data);
                if (isOrderUpdatePayload(data)) {
                    console.log('[LiveVoice] Updating current order items:', data.items);
                    onOrderUpdate(data.items);
                }
            } catch (e) {
                console.error('[LiveVoice] Failed to process data message:', e);
            }
        };
        room.on(RoomEvent.DataReceived, handleData);
        return () => {
            room.off(RoomEvent.DataReceived, handleData);
        };
    }, [room, onOrderUpdate]);

    return null;
};

const BackgroundMusic = ({ url }: { url?: string }) => {
    if (!url) return null;
    return (
        <audio
            src={url}
            autoPlay
            loop
            style={{ display: 'none' }}
            ref={(audio) => {
                if (audio) audio.volume = 0.2; 
            }}
        />
    );
};

const LiveVoiceAssistant: React.FC<LiveVoiceAssistantProps> = ({ onClose }) => {
    const [token, setToken] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [currentOrder, setCurrentOrder] = useState<OrderItem[]>([]);
    const [voiceSettings, setVoiceSettings] = useState<VoiceSettings | null>(null);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    const livekitUrl = import.meta.env.VITE_LIVEKIT_URL;

    console.log('[LiveVoice] CONFIG:', { apiUrl, livekitUrl });

    useEffect(() => {
        console.log('[LiveVoice] Starting token fetch...');
        const fetchConfig = async () => {
            try {
                const tokenRes = await axios.post<{ token: string }>(`${apiUrl}/api/livekit/token`, {
                    room_name: 'restaurant-chat',
                    participant_name: 'User_' + Math.floor(Math.random() * 1000),
                });
                setToken(tokenRes.data.token);

                const settingsRes = await axios.get<VoiceSettings>(`${apiUrl}/api/settings/voice-settings`);
                setVoiceSettings(settingsRes.data);
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : String(err);
                console.error('[LiveVoice] Config fetch FAILED:', message);
                setError(`Initial Setup Error: ${message}`);
            }
        };
        fetchConfig();
    }, [apiUrl]);

    if (error) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="glass-panel p-6 text-center">
                    <p className="text-red-500 mb-4 font-mono text-sm">{error}</p>
                    <button onClick={onClose} className="px-4 py-2 bg-red-600 rounded-xl hover:bg-red-500">Close</button>
                </div>
            </div>
        );
    }

    if (!token) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="glass-panel p-6 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Requesting access token...</p>
                </div>
            </div>
        );
    }

    console.log('[LiveVoice] Mounting LiveKitRoom component');
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="glass-panel w-full max-w-lg p-8 relative animate-scale-in">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 transition-colors hover:bg-white/10 rounded-full"
                >
                    <X size={24} />
                </button>

                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold gradient-text mb-2">Live Voice AI</h2>
                    <p className="text-gray-400">Speak naturally with our assistant</p>
                </div>

                <div className="flex flex-col items-center gap-8">
                    <LiveKitRoom
                        serverUrl={livekitUrl}
                        token={token}
                        connect={true}
                        audio={true}
                        video={false}
                        className="w-full"
                        onConnected={() => console.log('[LiveVoice] EVENT: onConnected')}
                        onDisconnected={() => {
                            console.log('[LiveVoice] EVENT: onDisconnected');
                            onClose();
                        }}
                        onError={(err) => console.error('[LiveVoice] EVENT: onError', err)}
                    >
                        <div className="flex flex-col items-center gap-4 w-full relative">
                            <ChatLog />
                            <OrderOverlay items={currentOrder} />
                            <ParticipantList />
                            <OrderDataListener onOrderUpdate={setCurrentOrder} />
                            <BackgroundMusic url={voiceSettings?.background_music_url} />

                            <div className="w-full flex flex-col items-center gap-6 mt-6 pb-2">
                                <BarVisualizer className="h-16 w-full max-w-[280px] text-sky-500" />

                                <div className="flex items-center justify-center w-full px-4 overflow-hidden">
                                    <div className="bg-white/5 border border-white/10 p-2 rounded-2xl shadow-xl flex justify-center">
                                        <VoiceAssistantControlBar controls={{ leave: true, microphone: true }} />
                                    </div>
                                </div>
                            </div>

                            <OrderOverlayMobile items={currentOrder} />
                            <TranscriptionLogger />
                            <AutoGreet />
                            <RoomMonitor />
                            <RoomAudioRenderer />
                        </div>
                    </LiveKitRoom>
                </div>
            </div>
        </div>
    );
};

export default LiveVoiceAssistant;
