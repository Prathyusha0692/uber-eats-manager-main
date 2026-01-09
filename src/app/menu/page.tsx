'use client';

import { useEffect, useState } from 'react';
import { MenuItem } from '@/lib/types';
import { Search, Edit2, Power, Plus } from 'lucide-react';
import AddMenuItemForm from '@/components/AddMenuItemForm';
import EditMenuItemForm from '@/components/EditMenuItemForm';

export default function MenuPage() {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

    useEffect(() => {
        loadMenu();
    }, []);

    const loadMenu = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/menu');
            if (response.ok) {
                const data = await response.json();
                setItems(data);
            }
        } catch (error) {
            console.error('Failed to load menu:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleAvailability = async (id: string, currentStatus: boolean) => {
        try {
            const response = await fetch(`/api/menu/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_available: !currentStatus })
            });

            if (response.ok) {
                const updated = await response.json();
                setItems(items.map(i => i.id === id ? updated : i));
            }
        } catch (error) {
            console.error('Failed to update item', error);
        }
    };

    const filteredItems = items.filter(i =>
        i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-4xl font-bold mb-2">Menu Management</h1>
                    <p className="text-gray-400">Manage your items and availability</p>
                </div>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Item
                </button>
            </div>

            <div className="mb-8 relative">
                <Search className="absolute left-3 top-3 text-gray-500" size={20} />
                <input
                    type="text"
                    placeholder="Search menu items..."
                    className="input-field w-full pl-10 py-3"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="text-center py-12 text-gray-500">Loading menu...</div>
            ) : (
                <div className="grid gap-4">
                    {filteredItems.map(item => (
                        <div key={item.id} className="glass-panel p-6 flex justify-between items-center group">
                            <div className="flex items-start gap-4">
                                {/* Placeholder for item image */}
                                <div className="w-16 h-16 rounded-lg bg-white/10 flex-shrink-0 overflow-hidden">
                                    {item.image_url ? (
                                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gray-700" />
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-lg">{item.name}</h3>
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-gray-400">
                                            {item.category}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-400 mt-1 max-w-md">{item.description}</p>
                                    <p className="font-medium mt-2">${item.price.toFixed(2)}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => toggleAvailability(item.id, item.is_available)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${item.is_available
                                        ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                        : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                        }`}
                                >
                                    <Power size={16} />
                                    {item.is_available ? 'Available' : 'Sold Out'}
                                </button>

                                <button
                                    onClick={() => setEditingItem(item)}
                                    className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                                >
                                    <Edit2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <AddMenuItemForm
                isOpen={showAddForm}
                onClose={() => setShowAddForm(false)}
                onSuccess={loadMenu}
            />

            <EditMenuItemForm
                isOpen={!!editingItem}
                item={editingItem}
                onClose={() => setEditingItem(null)}
                onSuccess={loadMenu}
            />
        </div>
    );
}
