import { Store, MenuItem, Order } from './types';

// Mock Data
const store: Store = {
    store_id: 'store_123',
    name: "Burger & Co.",
    status: 'ONLINE',
    rating: 4.8,
    image_url: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=80'
};

const menuItems: MenuItem[] = [
    {
        id: 'item_1',
        name: 'Classic Cheeseburger',
        description: 'Angus beef patty, cheddar cheese, lettuce, tomato, special sauce.',
        price: 12.99,
        currency: 'USD',
        category: 'Burgers',
        is_available: true,
    },
    {
        id: 'item_2',
        name: 'Truffle Fries',
        description: 'Crispy fries tossed with truffle oil and parmesan.',
        price: 6.99,
        currency: 'USD',
        category: 'Sides',
        is_available: true,
    },
    {
        id: 'item_3',
        name: 'Vanilla Shake',
        description: 'Hand-spun vanilla bean milkshake.',
        price: 5.99,
        currency: 'USD',
        category: 'Drinks',
        is_available: false,
    }
];

const orders: Order[] = [
    {
        order_id: 'ord_001',
        customer_name: 'Alice M.',
        items: [
            { item_id: 'item_1', name: 'Classic Cheeseburger', quantity: 2, special_instructions: 'No onions' },
            { item_id: 'item_2', name: 'Truffle Fries', quantity: 1 }
        ],
        total_amount: 32.97,
        currency: 'USD',
        status: 'PREPARING',
        created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString() // 15 mins ago
    },
    {
        order_id: 'ord_002',
        customer_name: 'Bob D.',
        items: [
            { item_id: 'item_1', name: 'Classic Cheeseburger', quantity: 1 }
        ],
        total_amount: 12.99,
        currency: 'USD',
        status: 'CREATED',
        created_at: new Date(Date.now() - 1000 * 60 * 2).toISOString() // 2 mins ago
    }
];

// Mock Service
export const EatsService = {
    getStore: async (): Promise<Store> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return { ...store };
    },

    toggleStoreStatus: async (): Promise<Store> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        store.status = store.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
        return { ...store };
    },

    getMenu: async (): Promise<MenuItem[]> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return [...menuItems];
    },

    updateItemAvailability: async (itemId: string, available: boolean): Promise<MenuItem> => {
        await new Promise(resolve => setTimeout(resolve, 300));
        const item = menuItems.find(i => i.id === itemId);
        if (item) {
            item.is_available = available;
            return { ...item };
        }
        throw new Error('Item not found');
    },

    getOrders: async (): Promise<Order[]> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return [...orders];
    },

    updateOrderStatus: async (orderId: string, status: Order['status']): Promise<Order> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        const order = orders.find(o => o.order_id === orderId);
        if (order) {
            order.status = status;
            return { ...order };
        }
        throw new Error('Order not found');
    },

    addMenuItem: async (item: MenuItem): Promise<MenuItem> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        menuItems.push(item);
        return item;
    },

    updateItem: async (itemId: string, updates: Partial<MenuItem>): Promise<MenuItem> => {
        await new Promise(resolve => setTimeout(resolve, 300));
        const index = menuItems.findIndex(i => i.id === itemId);
        if (index !== -1) {
            menuItems[index] = { ...menuItems[index], ...updates };
            return { ...menuItems[index] };
        }
        throw new Error('Item not found');
    }
};
