'use client';

import { useEffect, useState } from 'react';
import { Store, Order } from '@/lib/types';
import { Power, Clock, ShoppingBag, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [store, setStore] = useState<Store | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [storeRes, ordersRes] = await Promise.all([
          fetch('/api/store'),
          fetch('/api/orders')
        ]);

        if (storeRes.ok && ordersRes.ok) {
          const [storeData, ordersData] = await Promise.all([
            storeRes.json(),
            ordersRes.json()
          ]);
          setStore(storeData);
          setOrders(ordersData);
        }
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const toggleStatus = async () => {
    if (!store) return;

    const newStatus = store.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';

    try {
      const response = await fetch('/api/store/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        const updatedStore = await response.json();
        setStore(updatedStore);
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const activeOrders = orders.filter(o => ['CREATED', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP'].includes(o.status));
  const revenue = orders.reduce((acc, curr) => acc + curr.total_amount, 0);

  if (loading || !store) return <div className="p-12 text-center text-gray-500">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <header className="mb-12 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-400">Welcome back, {store.name}</p>
        </div>

        <button
          onClick={toggleStatus}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${store.status === 'ONLINE'
            ? 'bg-green-500 text-black hover:bg-green-400'
            : 'bg-red-500 text-white hover:bg-red-600'
            }`}
        >
          <Power size={20} />
          {store.status === 'ONLINE' ? 'Store Online' : 'Store Offline'}
        </button>
      </header>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-2 text-gray-400">
            <ShoppingBag size={20} />
            <span>Active Orders</span>
          </div>
          <p className="text-3xl font-bold">{activeOrders.length}</p>
        </div>
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-2 text-gray-400">
            <TrendingUp size={20} />
            <span>Today's Revenue</span>
          </div>
          <p className="text-3xl font-bold">${revenue.toFixed(2)}</p>
        </div>
        <div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-2 text-gray-400">
            <Clock size={20} />
            <span>Avg Prep Time</span>
          </div>
          <p className="text-3xl font-bold">18 min</p>
        </div>
      </div>

      {/* Active Orders Preview */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Live Orders</h2>
          <Link href="/orders" className="text-sm text-green-400 hover:text-green-300">View All</Link>
        </div>

        <div className="grid gap-4">
          {activeOrders.length === 0 ? (
            <div className="text-center py-12 glass-panel text-gray-500">
              No active orders right now.
            </div>
          ) : (
            activeOrders.map(order => (
              <div key={order.order_id} className="glass-panel p-6 flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-lg">#{order.order_id.slice(-4)}</span>
                    <span className="text-gray-400">• {order.customer_name}</span>
                  </div>
                  <div className="text-sm text-gray-400">
                    {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold">${order.total_amount.toFixed(2)}</span>
                  <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium">
                    {order.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
