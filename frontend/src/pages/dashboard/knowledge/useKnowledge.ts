import { useState, useEffect } from 'react';

export const useKnowledge = () => {
    const [knowledge, setKnowledge] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    useEffect(() => {
        fetchKnowledge();
    }, []);

    const fetchKnowledge = async () => {
        setLoading(true);
        setStatus(null);
        try {
            const resp = await fetch(`${API_URL}/api/config/knowledge`);
            const data = await resp.json();
            setKnowledge(data.knowledge);
        } catch (err) {
            console.error('Failed to fetch knowledge:', err);
            setStatus({ type: 'error', msg: 'Failed to load knowledge base from backend' });
        } finally {
            setLoading(false);
        }
    };

    const saveKnowledge = async () => {
        setLoading(true);
        setStatus(null);
        try {
            const response = await fetch(`${API_URL}/api/config/knowledge`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ knowledge })
            });
            if (response.ok) {
                setStatus({ type: 'success', msg: 'Knowledge base updated successfully in Real-Time!' });
            } else {
                const errorData = await response.json();
                setStatus({ type: 'error', msg: errorData.detail || 'Failed to update knowledge base.' });
            }
        } catch (error) {
            console.error('Save error:', error);
            setStatus({ type: 'error', msg: 'Network error while saving.' });
        } finally {
            setLoading(false);
        }
    };

    return {
        knowledge,
        setKnowledge,
        loading,
        status,
        fetchKnowledge,
        saveKnowledge
    };
};
