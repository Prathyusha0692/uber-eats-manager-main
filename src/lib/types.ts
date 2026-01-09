export interface Store {
    store_id: string;
    name: string;
    status: 'ONLINE' | 'OFFLINE' | 'PAUSED';
    rating: number;
    image_url: string;
}

export interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    image_url?: string;
    category: string;
    is_available: boolean;
}

export interface Order {
    order_id: string;
    customer_name: string;
    items: {
        item_id: string;
        name: string;
        quantity: number;
        special_instructions?: string;
    }[];
    total_amount: number;
    currency: string;
    status: 'CREATED' | 'ACCEPTED' | 'PREPARING' | 'READY_FOR_PICKUP' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED';
    created_at: string;
}
