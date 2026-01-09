import { Store, MenuItem, Order } from './types';
import { EatsService } from './eats-mock';
import { requestLogger } from './request-logger';

// Uber API endpoints
// For testing, we use the Sandbox API. 
// IMPORTANT: You must use PRODUCTION Client ID and Secret to authenticate, 
// even when using the Sandbox API endpoint.
const UBER_API_BASE = 'https://sandbox-api.uber.com/v2/eats';
const UBER_AUTH_BASE = 'https://login.uber.com/oauth/v2/token';

// Environment variables
const CLIENT_ID = process.env.UBER_CLIENT_ID;
const CLIENT_SECRET = process.env.UBER_CLIENT_SECRET;
const STORE_ID = process.env.UBER_STORE_ID;
const DEMO_MODE = process.env.DEMO_MODE === 'true';

// Token cache (in-memory, resets on server restart)
let cachedToken: { token: string; expiresAt: number } | null = null;

/**
 * Check if Uber API credentials are configured
 */
export function isUberAPIConfigured(): boolean {
    if (DEMO_MODE) {
        console.log('[Uber API] 🎭 DEMO MODE ENABLED: Skipping configuration check');
        return true;
    }
    const isConfigured = !!(CLIENT_ID && CLIENT_SECRET && STORE_ID);
    console.log('[Uber API] Configuration check:', {
        isConfigured,
        hasClientId: !!CLIENT_ID,
        hasClientSecret: !!CLIENT_SECRET,
        hasStoreId: !!STORE_ID
    });
    return isConfigured;
}

/**
 * Get OAuth access token for Uber API
 */
async function getAccessToken(): Promise<string> {
    if (DEMO_MODE) {
        return 'mock_token';
    }

    if (!CLIENT_ID || !CLIENT_SECRET) {
        throw new Error('Uber API credentials not configured');
    }

    // Check if cached token is still valid
    if (cachedToken && cachedToken.expiresAt > Date.now()) {
        return cachedToken.token;
    }

    try {
        const response = await fetch(UBER_AUTH_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: CLIENT_ID,
                client_secret: CLIENT_SECRET,
                grant_type: 'client_credentials',
                scope: 'eats.store eats.order'  // Removed eats.menu as it may not be enabled
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('[Uber API] ❌ OAuth Error Details:', errorText);
            throw new Error(`OAuth failed: ${response.status} - ${errorText}`);
        }

        const data = await response.json();

        // Cache token (expires in 1 hour typically, we'll use 50 minutes to be safe)
        cachedToken = {
            token: data.access_token,
            expiresAt: Date.now() + 50 * 60 * 1000
        };

        console.log('[Uber API] ✅ Successfully obtained OAuth token');
        return data.access_token;
    } catch (error) {
        console.error('[Uber API] ❌ Failed to get Uber access token:', error);
        throw error;
    }
}

/**
 * Fetch store details from Uber API
 */
export async function fetchStoreFromUber(): Promise<Store | null> {
    if (DEMO_MODE) {
        console.log('[Uber API] 🎭 DEMO MODE: Returning mock store data');
        const data = await EatsService.getStore();
        requestLogger.addLog('GET', `/stores/${STORE_ID || 'store_123'}`, undefined, 200, data);
        return data;
    }

    if (!isUberAPIConfigured()) {
        console.log('[Uber API] ⚠️  fetchStoreFromUber: Not configured, returning null');
        return null;
    }

    console.log('[Uber API] 🔄 Attempting to fetch store from Uber API...');
    try {
        const token = await getAccessToken();

        const response = await fetch(`${UBER_API_BASE}/stores/${STORE_ID}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            cache: 'no-store'
        });

        if (!response.ok) {
            console.error('[Uber API] ❌ Failed to fetch store from Uber:', response.status);
            return null;
        }

        const data = await response.json();
        console.log('[Uber API] ✅ Successfully fetched store from Uber:', data.name);

        return {
            store_id: data.store_id || data.id,
            name: data.name,
            status: data.online_status === 'ONLINE' ? 'ONLINE' : 'OFFLINE',
            rating: data.rating || 0,
            image_url: data.hero_image_url || data.image_url || ''
        };
    } catch (error) {
        console.error('[Uber API] ❌ Error fetching store from Uber:', error);
        return null;
    }
}

/**
 * Update store status in Uber API
 */
export async function updateStoreStatusInUber(status: 'ONLINE' | 'OFFLINE' | 'PAUSED'): Promise<boolean> {
    if (DEMO_MODE) {
        console.log('[Uber API] 🎭 DEMO MODE: Mocking store status update to', status);
        await EatsService.toggleStoreStatus(); // Simple toggle for mock
        requestLogger.addLog('POST', `/stores/${STORE_ID || 'store_123'}/status`, { status }, 200, { success: true });
        return true;
    }

    if (!isUberAPIConfigured()) {
        console.log('[Uber API] ⚠️  updateStoreStatusInUber: Not configured, returning false');
        return false;
    }

    console.log('[Uber API] 🔄 Attempting to update store status to:', status);
    try {
        const token = await getAccessToken();

        const response = await fetch(`${UBER_API_BASE}/stores/${STORE_ID}/status`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });

        const success = response.ok;
        if (success) {
            console.log('[Uber API] ✅ Successfully updated store status to:', status);
        } else {
            console.error('[Uber API] ❌ Failed to update store status:', response.status);
        }
        return success;
    } catch (error) {
        console.error('[Uber API] ❌ Error updating store status in Uber:', error);
        return false;
    }
}

/**
 * Fetch orders from Uber API
 */
export async function fetchOrdersFromUber(): Promise<Order[] | null> {
    if (DEMO_MODE) {
        console.log('[Uber API] 🎭 DEMO MODE: Returning mock orders');
        const data = await EatsService.getOrders();
        requestLogger.addLog('GET', `/stores/${STORE_ID || 'store_123'}/created-orders`, undefined, 200, { orders: data });
        return data;
    }

    if (!isUberAPIConfigured()) {
        console.log('[Uber API] ⚠️  fetchOrdersFromUber: Not configured, returning null');
        return null;
    }

    console.log('[Uber API] 🔄 Attempting to fetch orders from Uber API...');
    try {
        const token = await getAccessToken();

        const response = await fetch(`${UBER_API_BASE}/stores/${STORE_ID}/created-orders`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            cache: 'no-store'
        });

        if (!response.ok) {
            console.error('[Uber API] ❌ Failed to fetch orders from Uber:', response.status);
            return null;
        }

        const data = await response.json();
        console.log('[Uber API] ✅ Successfully fetched orders from Uber:', data.orders?.length || 0, 'orders');

        // Transform Uber API response to our format
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return data.orders?.map((o: any) => ({
            order_id: o.id,
            customer_name: o.eater?.first_name || 'Customer',
            items: o.cart?.items?.map((i: any) => ({
                item_id: i.id,
                name: i.title,
                quantity: i.quantity,
                special_instructions: i.special_instructions
            })) || [],
            total_amount: o.payment?.amount || 0,
            currency: o.payment?.currency_code || 'USD',
            status: o.state || 'CREATED',
            created_at: o.created_at
        })) || [];
    } catch (error) {
        console.error('[Uber API] ❌ Error fetching orders from Uber:', error);
        return null;
    }
}

/**
 * Update order status in Uber API
 */
export async function updateOrderStatusInUber(orderId: string, status: Order['status']): Promise<boolean> {
    if (DEMO_MODE) {
        console.log('[Uber API] 🎭 DEMO MODE: Mocking order status update', orderId, status);
        await EatsService.updateOrderStatus(orderId, status);
        requestLogger.addLog('POST', `/orders/${orderId}/status`, { status }, 200, { success: true });
        return true;
    }

    if (!isUberAPIConfigured()) {
        console.log('[Uber API] ⚠️  updateOrderStatusInUber: Not configured, returning false');
        return false;
    }

    console.log('[Uber API] 🔄 Attempting to update order', orderId, 'status to:', status);
    try {
        const token = await getAccessToken();

        const response = await fetch(`${UBER_API_BASE}/orders/${orderId}/status`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });

        const success = response.ok;
        if (success) {
            console.log('[Uber API] ✅ Successfully updated order status');
        } else {
            console.error('[Uber API] ❌ Failed to update order status:', response.status);
        }
        return success;
    } catch (error) {
        console.error('[Uber API] ❌ Error updating order status in Uber:', error);
        return false;
    }
}

/**
 * Fetch menu items from Uber API
 */
export async function fetchMenuFromUber(): Promise<MenuItem[] | null> {
    if (DEMO_MODE) {
        console.log('[Uber API] 🎭 DEMO MODE: Returning mock menu');
        const data = await EatsService.getMenu();
        requestLogger.addLog('GET', `/stores/${STORE_ID || 'store_123'}/menus`, undefined, 200, { menus: data });
        return data;
    }

    if (!isUberAPIConfigured()) {
        console.log('[Uber API] ⚠️  fetchMenuFromUber: Not configured, returning null');
        return null;
    }

    console.log('[Uber API] 🔄 Attempting to fetch menu from Uber API...');
    try {
        const token = await getAccessToken();

        const response = await fetch(`${UBER_API_BASE}/stores/${STORE_ID}/menus`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            cache: 'no-store'
        });

        if (!response.ok) {
            console.error('[Uber API] ❌ Failed to fetch menu from Uber:', response.status);
            return null;
        }

        const data = await response.json();

        // Transform Uber menu structure to our format
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const items: MenuItem[] = [];

        // Uber returns menus with categories and items nested
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data.menus?.forEach((menu: any) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            menu.categories?.forEach((category: any) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                category.items?.forEach((item: any) => {
                    items.push({
                        id: item.id,
                        name: item.title,
                        description: item.description || '',
                        price: item.price?.amount || 0,
                        currency: item.price?.currency_code || 'USD',
                        category: category.title,
                        is_available: item.is_available !== false,
                        image_url: item.image_url || ''
                    });
                });
            });
        });

        console.log('[Uber API] ✅ Successfully fetched menu from Uber:', items.length, 'items');
        return items;
    } catch (error) {
        console.error('[Uber API] ❌ Error fetching menu from Uber:', error);
        return null;
    }
}

/**
 * Update menu item availability in Uber API
 */
export async function updateMenuItemInUber(itemId: string, updates: Partial<MenuItem>): Promise<boolean> {
    if (DEMO_MODE) {
        console.log('[Uber API] 🎭 DEMO MODE: Mocking menu item update', itemId);
        await EatsService.updateItem(itemId, updates);
        requestLogger.addLog('PATCH', `/stores/${STORE_ID || 'store_123'}/menus/items/${itemId}`, updates, 200, { success: true });
        return true;
    }

    if (!isUberAPIConfigured()) {
        console.log('[Uber API] ⚠️  updateMenuItemInUber: Not configured, returning false');
        return false;
    }

    console.log('[Uber API] 🔄 Attempting to update menu item:', itemId);
    try {
        const token = await getAccessToken();

        const response = await fetch(`${UBER_API_BASE}/stores/${STORE_ID}/menus/items/${itemId}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                is_available: updates.is_available,
                price: updates.price ? { amount: updates.price } : undefined
            })
        });

        const success = response.ok;
        if (success) {
            console.log('[Uber API] ✅ Successfully updated menu item:', itemId);
        } else {
            console.error('[Uber API] ❌ Failed to update menu item:', response.status);
        }
        return success;
    } catch (error) {
        console.error('[Uber API] ❌ Error updating menu item in Uber:', error);
        return false;
    }
}

/**
 * Add a new menu item to Uber API
 */
export async function addMenuItemToUber(item: MenuItem): Promise<boolean> {
    if (DEMO_MODE) {
        console.log('[Uber API] 🎭 DEMO MODE: Mocking add menu item', item.name);
        await EatsService.addMenuItem(item);
        requestLogger.addLog('POST', `/stores/${STORE_ID || 'store_123'}/menus/items`, item, 201, { success: true, id: item.id });
        return true;
    }

    if (!isUberAPIConfigured()) {
        console.log('[Uber API] ⚠️  addMenuItemToUber: Not configured, returning false');
        return false;
    }

    // Note: Real Uber Eats API typically requires uploading the full menu structure.
    // For this demo, we'll just log that it's not fully implemented for production.
    console.log('[Uber API] ⚠️  addMenuItemToUber: Full menu upload not implemented for production');
    return false;
}
