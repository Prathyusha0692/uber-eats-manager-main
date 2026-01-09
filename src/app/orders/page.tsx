'use client';

import { useEffect, useState } from 'react';
import { Order } from '@/lib/types';
import { Clock, CheckCircle, XCircle, ChefHat } from 'lucide-react';

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await fetch('/api/orders');
                if (response.ok) {
                    const data = await response.json();
                    setOrders(data);
                }
            } catch (error) {
                console.error('Failed to load orders:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'PREPARING': return <ChefHat size={18} className="text-orange-400" />;
            case 'DELIVERED': return <CheckCircle size={18} className="text-green-400" />;
            case 'CANCELLED': return <XCircle size={18} className="text-red-400" />;
            default: return <Clock size={18} className="text-blue-400" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PREPARING': return 'bg-orange-500/20 text-orange-400';
            case 'DELIVERED': return 'bg-green-500/20 text-green-400';
            case 'CANCELLED': return 'bg-red-500/20 text-red-400';
            default: return 'bg-blue-500/20 text-blue-400';
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <h1 className="text-4xl font-bold mb-2">Order History</h1>
            <p className="text-gray-400 mb-8">View and manage all past and current orders</p>

            {loading ? (
                <div className="text-center py-12 text-gray-500">Loading orders...</div>
            ) : (
                <div className="space-y-4">
                    {orders.map(order => (
                        <div key={order.order_id} className="glass-panel p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="font-bold text-lg">#{order.order_id}</span>
                                        <span className="text-gray-400">• {new Date(order.created_at).toLocaleString()}</span>
                                    </div>
                                    <p className="text-lg">{order.customer_name}</p>
                                </div>
                                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                                    {getStatusIcon(order.status)}
                                    {order.status}
                                </div>
                            </div>

                            <div className="border-t border-white/10 pt-4 mt-4">
                                <div className="space-y-2">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-sm">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold w-6">{item.quantity}x</span>
                                                <span>{item.name}</span>
                                                {item.special_instructions && (
                                                    <span className="text-orange-400 text-xs italic">Note: {item.special_instructions}</span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end mt-4 pt-4 border-t border-white/10">
                                    <div className="text-right">
                                        <p className="text-xs text-gray-400">Total Amount</p>
                                        <p className="text-xl font-bold">${order.total_amount.toFixed(2)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
