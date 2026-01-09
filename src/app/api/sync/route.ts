import { NextResponse } from 'next/server';
import { saveStoreData, saveMenuData, saveOrdersData } from '@/lib/data-store';
import { fetchStoreFromUber, fetchMenuFromUber, fetchOrdersFromUber, isUberAPIConfigured } from '@/lib/uber-client';

export async function POST() {
    try {
        if (!isUberAPIConfigured()) {
            return NextResponse.json(
                { error: 'Uber API not configured. Cannot sync.' },
                { status: 400 }
            );
        }

        const results = {
            store: false,
            menu: false,
            orders: false,
            errors: [] as string[]
        };

        // Sync store
        try {
            const store = await fetchStoreFromUber();
            if (store) {
                await saveStoreData(store);
                results.store = true;
            }
        } catch (error) {
            results.errors.push(`Store sync failed: ${error}`);
        }

        // Sync menu
        try {
            const menu = await fetchMenuFromUber();
            if (menu) {
                await saveMenuData(menu);
                results.menu = true;
            }
        } catch (error) {
            results.errors.push(`Menu sync failed: ${error}`);
        }

        // Sync orders
        try {
            const orders = await fetchOrdersFromUber();
            if (orders) {
                await saveOrdersData(orders);
                results.orders = true;
            }
        } catch (error) {
            results.errors.push(`Orders sync failed: ${error}`);
        }

        return NextResponse.json({
            message: 'Sync completed',
            results
        });
    } catch (error) {
        console.error('Error during sync:', error);
        return NextResponse.json(
            { error: 'Failed to sync data from Uber API' },
            { status: 500 }
        );
    }
}
