import React, { useState } from 'react';
import { Plus, Search, Trash2, Edit, ToggleLeft, ToggleRight } from 'lucide-react';
import { useMenuItems, MenuItem, MenuItemCreate } from './useMenuItems';

const MenuSettings: React.FC = () => {
    const {
        items,
        loading,
        status,
        createItem,
        updateItem,
        deleteItem,
        toggleAvailability,
        setStatus
    } = useMenuItems();

    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('');

    const [formData, setFormData] = useState<MenuItemCreate>({
        name: '',
        price_cents: 0,
        category: '',
        description: '',
        is_available: true,
        currency: 'PKR'
    });

    const categories = [...new Set(items.map(item => item.category))];
    const filteredItems = items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = !categoryFilter || item.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const handleOpenModal = (item?: MenuItem) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                name: item.name,
                price_cents: item.price_cents,
                category: item.category,
                description: item.description || '',
                is_available: item.is_available,
                currency: item.currency
            });
        } else {
            setEditingItem(null);
            setFormData({
                name: '',
                price_cents: 0,
                category: '',
                description: '',
                is_available: true,
                currency: 'PKR'
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await updateItem(editingItem.id, formData);
            } else {
                await createItem(formData);
            }
            setShowModal(false);
        } catch (error) {
            // Error handled in hook
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this item?')) {
            await deleteItem(id);
        }
    };

    const formatPrice = (cents: number) => {
        return `Rs ${(cents / 100).toFixed(0)}`;
    };

    return (
        <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 animate-fade-in">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold gradient-text mb-2">Menu Manager</h1>
                        <p className="text-gray-400">Manage your restaurant menu items</p>
                    </div>
                    <button
                        onClick={() => handleOpenModal()}
                        className="flex items-center gap-2 px-6 py-3 bg-sky-600 text-white rounded-xl hover:bg-sky-500 transition-all shadow-lg shadow-sky-500/20"
                    >
                        <Plus size={20} />
                        Add Item
                    </button>
                </div>

                {/* Status Message */}
                {status && (
                    <div className={`mb-6 p-4 rounded-xl ${status.type === 'success' ? 'bg-green-500/20 border border-green-500/50 text-green-400' : 'bg-red-500/20 border border-red-500/50 text-red-400'}`}>
                        {status.msg}
                    </div>
                )}

                {/* Filters */}
                <div className="glass-panel p-6 mb-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search menu items..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                            />
                        </div>
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all cursor-pointer"
                        >
                            <option value="" className="bg-[#1e293b] text-white">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat} className="bg-[#1e293b] text-white">{cat}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="glass-panel overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center text-gray-400">Loading menu items...</div>
                    ) : filteredItems.length === 0 ? (
                        <div className="p-12 text-center text-gray-400">No menu items found</div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-white/5 border-b border-white/10">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Name</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Category</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Price</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Available</th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                                {filteredItems.map(item => (
                                    <tr key={item.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-white font-medium">{item.name}</div>
                                            {item.description && (
                                                <div className="text-sm text-gray-400 mt-1">{item.description}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1 bg-sky-500/20 text-sky-400 rounded-lg text-sm">
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-white font-medium">
                                            {formatPrice(item.price_cents)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => toggleAvailability(item.id, !item.is_available)}
                                                className="flex items-center gap-2 group"
                                            >
                                                {item.is_available ? (
                                                    <>
                                                        <ToggleRight className="text-green-400 group-hover:text-green-300 transition-colors" size={24} />
                                                        <span className="text-green-400 text-sm">In Stock</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <ToggleLeft className="text-gray-500 group-hover:text-gray-400 transition-colors" size={24} />
                                                        <span className="text-gray-500 text-sm">Out of Stock</span>
                                                    </>
                                                )}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleOpenModal(item)}
                                                    className="p-2 text-sky-400 hover:bg-sky-500/20 rounded-lg transition-all"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-[#0f172a] rounded-3xl p-8 max-w-md w-full border border-white/10 shadow-2xl animate-slide-up">
                            <h2 className="text-2xl font-bold gradient-text mb-6">
                                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Price (Rs)</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.price_cents / 100}
                                        onChange={(e) => setFormData({ ...formData, price_cents: parseFloat(e.target.value) * 100 })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                                    <textarea
                                        rows={3}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all resize-none"
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="available"
                                        checked={formData.is_available}
                                        onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                                        className="w-5 h-5 rounded bg-white/5 border-white/10 text-sky-600 focus:ring-sky-500"
                                    />
                                    <label htmlFor="available" className="text-sm text-gray-300">Available for order</label>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-3 bg-sky-600 text-white rounded-xl hover:bg-sky-500 transition-all shadow-lg shadow-sky-500/20"
                                    >
                                        {editingItem ? 'Update' : 'Create'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MenuSettings;
