import { useState, useEffect } from 'react';

export interface RestaurantProfile {
    id: string;
    name: string;
    address?: string;
    contact_phone?: string;
    contact_email?: string;
    is_open: boolean;
    created_at: string;
    updated_at: string;
}

export interface RestaurantProfileUpdate {
    name?: string;
    address?: string;
    contact_phone?: string;
    contact_email?: string;
}

export const useRestaurantProfile = () => {
    const [profile, setProfile] = useState<RestaurantProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/settings/restaurant-profile`);
            const data = await response.json();
            setProfile(data);
        } catch (error) {
            console.error('Error fetching restaurant profile:', error);
            setStatus({ type: 'error', msg: 'Failed to load restaurant profile' });
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = async (updates: RestaurantProfileUpdate) => {
        try {
            const response = await fetch(`${API_URL}/api/settings/restaurant-profile`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });

            if (!response.ok) throw new Error('Failed to update profile');

            const updatedProfile = await response.json();
            setProfile(updatedProfile);
            setStatus({ type: 'success', msg: 'Restaurant profile updated successfully!' });
            return updatedProfile;
        } catch (error) {
            console.error('Error updating restaurant profile:', error);
            setStatus({ type: 'error', msg: 'Failed to update restaurant profile' });
            throw error;
        }
    };

    const updateStatus = async (is_open: boolean) => {
        const previousProfile = profile;
        if (profile) {
            setProfile({ ...profile, is_open });
        }

        try {
            const response = await fetch(`${API_URL}/api/settings/restaurant-status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_open }),
            });

            if (!response.ok) throw new Error('Failed to update status');

            const updatedProfile = await response.json();
            setProfile(updatedProfile);
            setStatus({
                type: 'success',
                msg: `Restaurant is now ${is_open ? 'OPEN' : 'CLOSED'}`
            });
        } catch (error) {
            setProfile(previousProfile);
            console.error('Error updating restaurant status:', error);
            setStatus({ type: 'error', msg: 'Failed to update restaurant status' });
        }
    };

    return {
        profile,
        loading,
        status,
        updateProfile,
        updateStatus,
        setStatus
    };
};
