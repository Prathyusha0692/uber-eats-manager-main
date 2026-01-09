import fs from 'fs/promises';
import path from 'path';
import { Store, MenuItem, Order } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure data directory exists
async function ensureDataDir() {
    try {
        await fs.access(DATA_DIR);
    } catch {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }
}

// Generic read function
async function readJSONFile<T>(filename: string, defaultValue: T): Promise<T> {
    await ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    
    try {
        const content = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(content);
    } catch (error) {
        // If file doesn't exist, create it with default value
        await fs.writeFile(filePath, JSON.stringify(defaultValue, null, 2));
        return defaultValue;
    }
}

// Generic write function
async function writeJSONFile<T>(filename: string, data: T): Promise<void> {
    await ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// Store operations
export async function getStoreData(): Promise<Store> {
    const defaultStore: Store = {
        store_id: 'store_default',
        name: 'My Restaurant',
        status: 'OFFLINE',
        rating: 0,
        image_url: ''
    };
    return readJSONFile('store.json', defaultStore);
}

export async function saveStoreData(store: Store): Promise<void> {
    await writeJSONFile('store.json', store);
}

// Menu operations
export async function getMenuData(): Promise<MenuItem[]> {
    return readJSONFile('menu.json', []);
}

export async function saveMenuData(menu: MenuItem[]): Promise<void> {
    await writeJSONFile('menu.json', menu);
}

export async function addMenuItem(item: MenuItem): Promise<MenuItem> {
    const menu = await getMenuData();
    menu.push(item);
    await saveMenuData(menu);
    return item;
}

export async function updateMenuItem(itemId: string, updates: Partial<MenuItem>): Promise<MenuItem | null> {
    const menu = await getMenuData();
    const index = menu.findIndex(item => item.id === itemId);
    
    if (index === -1) return null;
    
    menu[index] = { ...menu[index], ...updates };
    await saveMenuData(menu);
    return menu[index];
}

export async function deleteMenuItem(itemId: string): Promise<boolean> {
    const menu = await getMenuData();
    const filteredMenu = menu.filter(item => item.id !== itemId);
    
    if (filteredMenu.length === menu.length) return false;
    
    await saveMenuData(filteredMenu);
    return true;
}

// Order operations
export async function getOrdersData(): Promise<Order[]> {
    return readJSONFile('orders.json', []);
}

export async function saveOrdersData(orders: Order[]): Promise<void> {
    await writeJSONFile('orders.json', orders);
}

export async function updateOrderStatus(orderId: string, status: Order['status']): Promise<Order | null> {
    const orders = await getOrdersData();
    const index = orders.findIndex(order => order.order_id === orderId);
    
    if (index === -1) return null;
    
    orders[index].status = status;
    await saveOrdersData(orders);
    return orders[index];
}

export async function addOrder(order: Order): Promise<Order> {
    const orders = await getOrdersData();
    orders.push(order);
    await saveOrdersData(orders);
    return order;
}
