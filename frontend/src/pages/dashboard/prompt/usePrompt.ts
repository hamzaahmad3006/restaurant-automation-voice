import { useState, useEffect } from 'react';

export const usePrompt = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    useEffect(() => {
        fetchPrompt();
    }, []);

    const fetchPrompt = async () => {
        setLoading(true);
        setStatus(null);
        try {
            const resp = await fetch(`${API_URL}/api/config/prompt`);
            const data = await resp.json();
            setPrompt(data.prompt);
        } catch (err) {
            console.error('Failed to fetch prompt:', err);
            setStatus({ type: 'error', msg: 'Failed to load prompt from backend' });
        } finally {
            setLoading(false);
        }
    };

    const savePrompt = async () => {
        setLoading(true);
        setStatus(null);
        try {
            const response = await fetch(`${API_URL}/api/config/prompt`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            });
            if (response.ok) {
                setStatus({ type: 'success', msg: 'System intelligence updated successfully in Real-Time!' });
            } else {
                setStatus({ type: 'error', msg: 'Failed to update prompt.' });
            }
        } catch (error) {
            console.error('Save error:', error);
            setStatus({ type: 'error', msg: 'Network error while saving.' });
        } finally {
            setLoading(false);
        }
    };

    return {
        prompt,
        setPrompt,
        loading,
        status,
        fetchPrompt,
        savePrompt
    };
};
