import { useState, useEffect } from 'react';

export interface VoiceSettings {
    cartesia_voice_id: string;
    stability: number;
    similarity_boost: number;
    background_music_url?: string;
}

export const ELEVENLABS_VOICES = [
    { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel (Clear & Natural)', preview: 'English Female' },
    { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella (Expressive)', preview: 'English Female' },
    { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni (Warm Male)', preview: 'English Male' },
    { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi (Strong Female)', preview: 'English Female' },
    { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli (Friendly)', preview: 'English Female' }
];

export const DEEPGRAM_VOICES = ELEVENLABS_VOICES; 
export const CARTESIA_VOICES = ELEVENLABS_VOICES; 

export const useVoiceSettings = () => {
    const [settings, setSettings] = useState<VoiceSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/settings/voice-settings`);
            const data = await response.json();
            setSettings(data);
        } catch (error) {
            console.error('Error fetching voice settings:', error);
            setStatus({ type: 'error', msg: 'Failed to load voice settings' });
        } finally {
            setLoading(false);
        }
    };

    const updateSettings = async (updates: Partial<VoiceSettings>) => {
        try {
            const response = await fetch(`${API_URL}/api/settings/voice-settings`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });

            if (!response.ok) throw new Error('Failed to update voice settings');

            const updatedSettings = await response.json();
            setSettings(updatedSettings);
            setStatus({ type: 'success', msg: 'Voice settings updated successfully!' });
            return updatedSettings;
        } catch (error) {
            console.error('Error updating voice settings:', error);
            setStatus({ type: 'error', msg: 'Failed to update voice settings' });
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
