import { useState, useEffect } from 'react';

export interface MenuItem {
    id: string;
    restaurant_id: string;
    name: string;
    price_cents: number;
    currency: string;
    category: string;
    description?: string;
    is_available: boolean;
    created_at: string;
    updated_at: string;
}

export interface MenuItemCreate {
    name: string;
    price_cents: number;
    category: string;
    description?: string;
    is_available?: boolean;
    currency?: string;
}

export const useMenuItems = () => {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async (category?: string, available?: boolean, search?: string) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (category) params.append('category', category);
            if (available !== undefined) params.append('available', available.toString());
            if (search) params.append('search', search);

            const response = await fetch(`${API_URL}/api/settings/menu-items?${params}`);
            const data = await response.json();
            setItems(data.items || []);
        } catch (error) {
            console.error('Error fetching menu items:', error);
            setStatus({ type: 'error', msg: 'Failed to load menu items' });
        } finally {
            setLoading(false);
        }
    };

    const createItem = async (item: MenuItemCreate) => {
        try {
            const response = await fetch(`${API_URL}/api/settings/menu-items`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item),
            });

            if (!response.ok) throw new Error('Failed to create item');

            const newItem = await response.json();
            setItems([...items, newItem]);
            setStatus({ type: 'success', msg: 'Menu item created successfully!' });
            return newItem;
        } catch (error) {
            console.error('Error creating menu item:', error);
            setStatus({ type: 'error', msg: 'Failed to create menu item' });
            throw error;
        }
    };

    const updateItem = async (id: string, updates: Partial<MenuItemCreate>) => {
        try {
            const response = await fetch(`${API_URL}/api/settings/menu-items/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });

            if (!response.ok) throw new Error('Failed to update item');

            const updatedItem = await response.json();
            setItems(items.map(item => item.id === id ? updatedItem : item));
            setStatus({ type: 'success', msg: 'Menu item updated successfully!' });
            return updatedItem;
        } catch (error) {
            console.error('Error updating menu item:', error);
            setStatus({ type: 'error', msg: 'Failed to update menu item' });
            throw error;
        }
    };

    const deleteItem = async (id: string) => {
        try {
            const response = await fetch(`${API_URL}/api/settings/menu-items/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) throw new Error('Failed to delete item');

            setItems(items.filter(item => item.id !== id));
            setStatus({ type: 'success', msg: 'Menu item deleted successfully!' });
        } catch (error) {
            console.error('Error deleting menu item:', error);
            setStatus({ type: 'error', msg: 'Failed to delete menu item' });
            throw error;
        }
    };

    const toggleAvailability = async (id: string, is_available: boolean) => {
        const previousItems = [...items];
        setItems(items.map(item => item.id === id ? { ...item, is_available } : item));

        try {
            const response = await fetch(`${API_URL}/api/settings/menu-items/${id}/availability?is_available=${is_available}`, {
                method: 'PATCH',
            });

            if (!response.ok) throw new Error('Failed to toggle availability');

            const updatedItem = await response.json();
            setItems(items.map(item => item.id === id ? updatedItem : item));
        } catch (error) {
            setItems(previousItems);
            console.error('Error toggling availability:', error);
            setStatus({ type: 'error', msg: 'Failed to update availability' });
        }
    };

    return {
        items,
        loading,
        status,
        fetchItems,
        createItem,
        updateItem,
        deleteItem,
        toggleAvailability,
        setStatus
    };
};
