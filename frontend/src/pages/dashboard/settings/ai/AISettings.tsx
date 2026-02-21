import React, { useState } from 'react';
import { Brain, Cpu, Save, Zap, Thermometer } from 'lucide-react';
import { useAISettings, AI_MODELS } from './useAISettings';

const AISettings: React.FC = () => {
    const {
        settings,
        loading,
        status,
        updateSettings
    } = useAISettings();

    const [modelKey, setModelKey] = useState('');
    const [temperature, setTemperature] = useState(0.2);
    const [hasChanges, setHasChanges] = useState(false);

    React.useEffect(() => {
        if (settings) {
            setModelKey(settings.model_key);
            setTemperature(settings.temperature);
        }
    }, [settings]);

    const handleSave = async () => {
        try {
            await updateSettings({
                model_key: modelKey,
                temperature: temperature
            });
            setHasChanges(false);
        } catch (error) {
            // Error handled in hook
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0f172a] p-8 flex items-center justify-center">
                <div className="text-white text-xl flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-sky-500 border-t-transparent animate-spin rounded-full" />
                    Loading AI settings...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 animate-fade-in">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold gradient-text mb-2">AI Brain Settings</h1>
                    <p className="text-gray-400">Configure the intelligence and response style of your assistant</p>
                </div>

                {/* Status Message */}
                {status && (
                    <div className={`mb-6 p-4 rounded-xl animate-slide-up ${status.type === 'success' ? 'bg-green-500/20 border border-green-500/50 text-green-400' : 'bg-red-500/20 border border-red-500/50 text-red-400'}`}>
                        {status.msg}
                    </div>
                )}

                {/* Model Selection */}
                <div className="glass-panel p-8 mb-6">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Cpu size={24} className="text-sky-400" />
                        Select AI Model
                    </h2>

                    <div className="space-y-4">
                        {AI_MODELS.map((model) => (
                            <button
                                key={model.id}
                                onClick={() => { setModelKey(model.id); setHasChanges(true); }}
                                className={`w-full flex items-center justify-between p-6 rounded-xl border transition-all ${modelKey === model.id
                                    ? 'bg-sky-500/20 border-sky-500 shadow-lg shadow-sky-500/20'
                                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                                    }`}
                            >
                                <div className="text-left flex items-center gap-4">
                                    <div className={`p-3 rounded-lg ${modelKey === model.id ? 'bg-sky-500/50' : 'bg-white/5'}`}>
                                        <Zap size={20} className={modelKey === model.id ? 'text-white' : 'text-sky-400'} />
                                    </div>
                                    <div>
                                        <div className={`font-semibold text-lg ${modelKey === model.id ? 'text-white' : 'text-gray-300'}`}>
                                            {model.name}
                                        </div>
                                        <div className="text-sm text-gray-500">Provider: {model.provider}</div>
                                    </div>
                                </div>
                                {modelKey === model.id && (
                                    <div className="px-4 py-1 bg-sky-500 text-white text-xs font-bold rounded-full">
                                        ACTIVE
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Temperature Control */}
                <div className="glass-panel p-8">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Thermometer size={24} className="text-sky-400" />
                        Response Temperature
                    </h2>

                    <div className="space-y-8">
                        <div className="p-6 bg-white/5 rounded-2xl">
                            <div className="flex justify-between mb-4">
                                <label className="text-sm font-medium text-gray-300">Creativity Level</label>
                                <span className="text-sky-400 font-bold text-xl">{temperature.toFixed(2)}</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.01"
                                value={temperature}
                                onChange={(e) => { setTemperature(parseFloat(e.target.value)); setHasChanges(true); }}
                                className="w-full h-3 bg-white/5 rounded-lg appearance-none cursor-pointer accent-sky-500"
                            />
                            <div className="flex justify-between mt-4 text-xs text-gray-400">
                                <div className="text-left">
                                    <span className="font-bold text-gray-300">Precise</span>
                                    <p>Strictly factual and short responses</p>
                                </div>
                                <div className="text-right">
                                    <span className="font-bold text-gray-300">Creative</span>
                                    <p>More expressive and varied language</p>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={!hasChanges}
                            className={`w-full flex items-center justify-center gap-2 px-6 py-5 rounded-2xl font-bold text-lg transition-all ${hasChanges
                                ? 'bg-sky-600 text-white hover:bg-sky-500 shadow-xl shadow-sky-500/30'
                                : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/10'
                                }`}
                        >
                            <Save size={24} />
                            {hasChanges ? 'Save Intelligence Updates' : 'Brain is Synced'}
                        </button>
                    </div>
                </div>

                <div className="mt-8 flex items-center gap-3 p-6 bg-sky-500/10 border border-sky-500/20 rounded-2xl">
                    <Brain className="text-sky-400 shrink-0" size={32} />
                    <p className="text-sky-300/80 text-sm italic">
                        "Temperature controls how the AI predicts the next word. Lower values make it more consistent, while higher values make it more spontaneous."
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AISettings;
