import React, { useState } from 'react';
import { Mic, Music, Save, Play, Check, Users } from 'lucide-react';
import { useVoiceSettings, ELEVENLABS_VOICES } from './useVoiceSettings';

const VoiceSettings: React.FC = () => {
    const {
        settings,
        loading,
        status,
        updateSettings,
        setStatus
    } = useVoiceSettings();

    const [voiceId, setVoiceId] = useState('');
    const [bgMusic, setBgMusic] = useState('');
    const [stability, setStability] = useState(0.5);
    const [hasChanges, setHasChanges] = useState(false);

    React.useEffect(() => {
        if (settings) {
            setVoiceId(settings.cartesia_voice_id);
            setBgMusic(settings.background_music_url || '');
            setStability(settings.stability);
        }
    }, [settings]);

    const handleSave = async () => {
        try {
            await updateSettings({
                cartesia_voice_id: voiceId,
                background_music_url: bgMusic,
                stability: stability
            });
            setHasChanges(false);
        } catch (error) {
            // Error handled in hook
        }
    };

    const onVoiceSelect = (id: string) => {
        setVoiceId(id);
        setHasChanges(true);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0f172a] p-8 flex items-center justify-center">
                <div className="text-white text-xl flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-sky-500 border-t-transparent animate-spin rounded-full" />
                    Loading voice settings...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 animate-fade-in">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold gradient-text mb-2">Voice Configuration</h1>
                    <p className="text-gray-400">Manage AI voice character and background ambience</p>
                </div>

                {/* Status Message */}
                {status && (
                    <div className={`mb-6 p-4 rounded-xl animate-slide-up ${status.type === 'success' ? 'bg-green-500/20 border border-green-500/50 text-green-400' : 'bg-red-500/20 border border-red-500/50 text-red-400'}`}>
                        {status.msg}
                    </div>
                )}

                {/* Voice Selection (Characters) */}
                <div className="glass-panel p-8 mb-6">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Users size={24} className="text-sky-400" />
                        Select AI Character
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">
                        {ELEVENLABS_VOICES.map((voice) => (
                            <button
                                key={voice.id}
                                onClick={() => onVoiceSelect(voice.id)}
                                className={`flex items-center justify-between p-4 rounded-xl border transition-all ${voiceId === voice.id
                                    ? 'bg-sky-500/20 border-sky-500 shadow-lg shadow-sky-500/20'
                                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                                    }`}
                            >
                                <div className="text-left">
                                    <div className={`font-semibold ${voiceId === voice.id ? 'text-white' : 'text-gray-300'}`}>
                                        {voice.name}
                                    </div>
                                    <div className="text-xs text-gray-500">{voice.preview}</div>
                                </div>
                                {voiceId === voice.id && <Check className="text-sky-400" size={20} />}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Background Music Card */}
                <div className="glass-panel p-8 mb-6">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Music size={24} className="text-sky-400" />
                        Background Ambience
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Music/Ambience URL (Streaming Link)
                            </label>
                            <div className="relative">
                                <Music className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type="text"
                                    value={bgMusic}
                                    onChange={(e) => { setBgMusic(e.target.value); setHasChanges(true); }}
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                                    placeholder="https://example.com/stream-link"
                                />
                            </div>
                            <p className="mt-2 text-xs text-gray-500">Provide an MP3 or streaming link to play in the background during AI calls.</p>
                        </div>
                    </div>
                </div>

                {/* Voice Controls */}
                <div className="glass-panel p-8">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Mic size={24} className="text-sky-400" />
                        Voice Dynamics
                    </h2>

                    <div className="space-y-8">
                        <div>
                            <div className="flex justify-between mb-4">
                                <label className="text-sm font-medium text-gray-300">Speech Stability</label>
                                <span className="text-sky-400 font-bold">{stability.toFixed(2)}</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.01"
                                value={stability}
                                onChange={(e) => { setStability(parseFloat(e.target.value)); setHasChanges(true); }}
                                className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-sky-500"
                            />
                            <div className="flex justify-between mt-2 text-xs text-gray-500">
                                <span>Dynamic</span>
                                <span>Steady</span>
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={!hasChanges}
                            className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-semibold transition-all ${hasChanges
                                ? 'bg-sky-600 text-white hover:bg-sky-500 shadow-lg shadow-sky-500/20'
                                : 'bg-white/5 text-gray-400 cursor-not-allowed border border-white/10'
                                }`}
                        >
                            <Save size={20} />
                            {hasChanges ? 'Update Voice Settings' : 'Settings Up-to-date'}
                        </button>
                    </div>
                </div>

                <div className="mt-6 p-4 bg-sky-500/10 border border-sky-500/20 rounded-xl text-center">
                    <p className="text-sky-300 text-sm italic">
                        ✨ <strong>Instant Sync:</strong> ElevenLabs voices deliver ultra-realistic, premium AI speech.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default VoiceSettings;
