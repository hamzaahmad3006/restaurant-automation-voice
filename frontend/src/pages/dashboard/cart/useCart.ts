import { useState, useEffect } from 'react';
import axios from 'axios';
import { Order, Complaint } from '../../../../types';

export const useData = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [ordersRes, complaintsRes] = await Promise.all([
                axios.get(`${apiUrl}/api/cart`),
                axios.get(`${apiUrl}/api/tickets`)
            ]);
            setOrders(ordersRes.data.items);
            setComplaints(complaintsRes.data.tickets);
        } catch (error) {
            console.error('Data fetch error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const removeOrderItem = async (orderId: string, itemName: string) => {
        const res = await axios.patch(`${apiUrl}/api/orders/${orderId}/items/remove`, {
            item_name: itemName
        });
        const updated = res.data.order;
        if (updated) {
            setOrders(prev => prev.map(order => order.id === orderId ? updated : order));
        }
        return updated;
    };

    const cancelOrder = async (orderId: string) => {
        const res = await axios.patch(`${apiUrl}/api/orders/${orderId}/cancel`);
        const updated = res.data.order;
        if (updated) {
            setOrders(prev => prev.map(order => order.id === orderId ? updated : order));
        }
        return updated;
    };

    useEffect(() => {
        fetchData();
    }, []);

    return { orders, complaints, isLoading, refresh: fetchData, removeOrderItem, cancelOrder };
};
