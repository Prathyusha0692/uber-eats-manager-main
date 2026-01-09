'use server';

import { Store, MenuItem, Order } from './types';

const UBER_API_BASE = 'https://api.uber.com/v2/eats'; // Eats API is v2
const CLIENT_ID = process.env.UBER_CLIENT_ID;
const CLIENT_SECRET = process.env.UBER_CLIENT_SECRET;
const STORE_ID = process.env.UBER_STORE_ID; // Needed for Eats

async function getAccessToken() {
    if (!CLIENT_ID || !CLIENT_SECRET) {
        throw new Error('Missing API Credentials');
    }

    const response = await fetch('https://login.uber.com/oauth/v2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            grant_type: 'client_credentials',
            scope: 'eats.store eats.order eats.menu' // Eats scopes
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('Token Error:', errorText);
        throw new Error(`Failed to get access token: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.access_token;
}

export async function getStore(): Promise<Store> {
    try {
        const token = await getAccessToken();

        const response = await fetch(`${UBER_API_BASE}/stores/${STORE_ID}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            cache: 'no-store'
        });

        if (!response.ok) throw new Error('Failed to fetch store');

        const data = await response.json();
        return {
            store_id: data.store_id,
            name: data.name,
            status: data.online_status === 'ONLINE' ? 'ONLINE' : 'OFFLINE',
            rating: data.rating || 0,
            image_url: data.hero_image_url || ''
        };
    } catch (error) {
        console.error('Get Store Error:', error);
        // Fallback for demo if API fails
        return {
            store_id: 'demo',
            name: 'Demo Store (API Error)',
            status: 'OFFLINE',
            rating: 0,
            image_url: ''
        };
    }
}

export async function toggleStoreStatus(): Promise<Store> {
    const token = await getAccessToken();
    const current = await getStore();
    const newStatus = current.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';

    // Note: Real API endpoint might differ for status toggling
    const response = await fetch(`${UBER_API_BASE}/stores/${STORE_ID}/status`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
    });

    if (!response.ok) throw new Error('Failed to update status');

    return getStore(); // Return updated store
}

export async function getOrders(): Promise<Order[]> {
    try {
        const token = await getAccessToken();

        const response = await fetch(`${UBER_API_BASE}/stores/${STORE_ID}/created-orders`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            cache: 'no-store'
        });

        if (!response.ok) return [];

        const data = await response.json();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return data.orders.map((o: any) => ({
            order_id: o.id,
            customer_name: o.eater.first_name,
            items: o.cart.items.map((i: any) => ({
                item_id: i.id,
                name: i.title,
                quantity: i.quantity,
                special_instructions: i.special_instructions
            })),
            total_amount: o.payment.amount,
            currency: o.payment.currency_code,
            status: o.state, // Map to our types if needed
            created_at: o.created_at
        }));
    } catch (error) {
        console.error('Get Orders Error:', error);
        return [];
    }
}

export async function getMenu(): Promise<MenuItem[]> {
    // Simplified menu fetch
    return [];
}

export async function updateItemAvailability(itemId: string, available: boolean): Promise<MenuItem> {
    // Implementation would go here
    throw new Error('Not implemented');
}
