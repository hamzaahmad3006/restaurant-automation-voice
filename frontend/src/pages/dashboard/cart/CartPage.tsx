import React, { useMemo, useState } from 'react';
import { useData } from './useCart';
import { ShoppingCart, Ticket, Clock, Package, Trash2, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Order, Complaint, OrderItem } from '../../../../types';

const CartPage: React.FC = () => {
    const { orders, complaints, isLoading, removeOrderItem, cancelOrder } = useData();
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const isOrderItem = (value: unknown): value is OrderItem => {
        if (!value || typeof value !== 'object') return false;
        const item = value as Record<string, unknown>;
        return typeof item.name === 'string'
            && typeof item.quantity === 'number'
            && (typeof item.price === 'number' || typeof item.price === 'undefined');
    };

    const normalizedItems = useMemo(() => {
        if (!selectedOrder) return [];
        const rawItems: unknown = selectedOrder.items;
        if (Array.isArray(rawItems) && rawItems.every(isOrderItem)) return rawItems;
        if (typeof rawItems !== 'string') return [];
        try {
            const parsed = JSON.parse(rawItems) as unknown;
            return Array.isArray(parsed) && parsed.every(isOrderItem) ? parsed : [];
        } catch {
            return [];
        }
    }, [selectedOrder]);

    const handleRemoveItem = async (itemName: string) => {
        if (!selectedOrder || !itemName) return;
        const updated = await removeOrderItem(selectedOrder.id, itemName);
        if (updated) {
            setSelectedOrder(updated);
        }
    };

    const handleCancelOrder = async () => {
        if (!selectedOrder) return;
        const updated = await cancelOrder(selectedOrder.id);
        if (updated) {
            setSelectedOrder(updated);
        }
    };

    return (
        <div className="p-6 h-screen overflow-y-auto max-w-6xl mx-auto space-y-10">
            <header className="animate-fade-in">
                <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
                <p className="text-gray-400">Track your orders and complaint status.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                        <ShoppingCart className="text-sky-500" />
                        <h2 className="text-xl font-semibold">Active Orders</h2>
                    </div>
                    {isLoading ? (
                        <div className="glass-panel p-8 text-center text-gray-500">Loading orders...</div>
                    ) : orders.length === 0 ? (
                        <div className="glass-panel p-8 text-center text-gray-500">No active orders found.</div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order: Order) => (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="glass-panel p-5 flex justify-between items-center group hover:border-sky-500/50 transition-all cursor-pointer"
                                    onClick={() => setSelectedOrder(order)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="bg-sky-500/10 p-3 rounded-xl text-sky-400">
                                            <Package size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-medium">Order #{order.id.slice(0, 8)}</h3>
                                            <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                                                <Clock size={12} />
                                                <span>{new Date(order.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="block font-bold text-lg">${order.total_price.toFixed(2)}</span>
                                        <span className={`text-[10px] px-2 py-1 rounded-full uppercase font-bold ${order.status === 'delivered'
                                            ? 'bg-green-500/20 text-green-400'
                                            : order.status === 'cancelled'
                                                ? 'bg-red-500/20 text-red-400'
                                                : 'bg-yellow-500/20 text-yellow-400'
                                            }`}>
                                            {order.status}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                        <Ticket className="text-cyan-500" />
                        <h2 className="text-xl font-semibold">Resolved / Open Tickets</h2>
                    </div>
                    {isLoading ? (
                        <div className="glass-panel p-8 text-center text-gray-500">Loading tickets...</div>
                    ) : complaints.length === 0 ? (
                        <div className="glass-panel p-8 text-center text-gray-500">No tickets found.</div>
                    ) : (
                        <div className="space-y-4">
                            {complaints.map((ticket: Complaint) => (
                                <motion.div
                                    key={ticket.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="glass-panel p-5 border-l-4 border-l-cyan-500"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs font-mono text-cyan-400">{ticket.ticket_id}</span>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${ticket.status === 'resolved' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
                                            }`}>
                                            {ticket.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-300 line-clamp-2">{ticket.description}</p>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="glass-panel max-w-lg w-full p-6 relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedOrder(null)}
                            className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
                        >
                            ✕
                        </button>
                        <h3 className="text-xl font-semibold mb-2">
                            Order #{selectedOrder.id.slice(0, 8)}
                        </h3>
                        <p className="text-xs text-gray-400 mb-4">
                            {new Date(selectedOrder.created_at).toLocaleString()}
                        </p>
                        <div className="space-y-3">
                            {normalizedItems.length === 0 ? (
                                <p className="text-gray-400">No item details available.</p>
                            ) : (
                                normalizedItems.map((item, index: number) => (
                                    <div
                                        key={`${item.name || 'item'}-${index}`}
                                        className="flex items-center justify-between border border-white/10 rounded-xl p-3"
                                    >
                                        <div>
                                            <p className="font-medium">{item.name || 'Item'}</p>
                                            <p className="text-xs text-gray-400">Qty: {item.quantity || 1}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {item.price != null && (
                                                <span className="text-sm font-semibold">Rs {item.price}</span>
                                            )}
                                            <button
                                                onClick={() => handleRemoveItem(item.name || '')}
                                                className="text-red-400 hover:text-red-300 transition-colors"
                                                title="Remove item"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="mt-4 flex items-center justify-between text-sm text-gray-300">
                            <span>Status: {selectedOrder.status}</span>
                            <span className="font-semibold">Total: Rs {selectedOrder.total_price}</span>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={handleCancelOrder}
                                disabled={selectedOrder.status === 'cancelled' || selectedOrder.status === 'delivered'}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <XCircle size={16} />
                                Cancel Order
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CartPage;
