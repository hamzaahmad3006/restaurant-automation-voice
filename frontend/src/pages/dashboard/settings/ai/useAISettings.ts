import { useState, useEffect } from 'react';

export interface AISettings {
    model_key: string;
    temperature: number;
}

export const AI_MODELS = [
    { id: 'llama-3.1-70b-versatile', name: 'Llama 3.1 70B (Balanced)', provider: 'Groq' },
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Super Fast)', provider: 'Groq' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B (Complex Logic)', provider: 'Groq' },
    { id: 'gemma2-9b-it', name: 'Gemma 2 9B (Creative)', provider: 'Groq' }
];

export const useAISettings = () => {
    const [settings, setSettings] = useState<AISettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/settings/ai-settings`);
            const data = await response.json();
            setSettings(data);
        } catch (error) {
            console.error('Error fetching AI settings:', error);
            setStatus({ type: 'error', msg: 'Failed to load AI settings' });
        } finally {
            setLoading(false);
        }
    };

    const updateSettings = async (updates: Partial<AISettings>) => {
        try {
            const response = await fetch(`${API_URL}/api/settings/ai-settings`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });

            if (!response.ok) throw new Error('Failed to update AI settings');

            const updatedSettings = await response.json();
            setSettings(updatedSettings);
            setStatus({ type: 'success', msg: 'AI brain settings updated successfully!' });
            return updatedSettings;
        } catch (error) {
            console.error('Error updating AI settings:', error);
            setStatus({ type: 'error', msg: 'Failed to update AI settings' });
            throw error;
        }
    };

    return {
        settings,
        loading,
        status,
        updateSettings,
        setStatus
    };
};
