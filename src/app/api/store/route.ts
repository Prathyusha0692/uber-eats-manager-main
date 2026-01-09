import { NextResponse } from 'next/server';
import { getStoreData, saveStoreData } from '@/lib/data-store';
import { fetchStoreFromUber, isUberAPIConfigured } from '@/lib/uber-client';

export async function GET() {
    try {
        // Try to fetch from Uber API first
        if (isUberAPIConfigured()) {
            const uberStore = await fetchStoreFromUber();
            if (uberStore) {
                // Save to local storage for caching
                await saveStoreData(uberStore);
                return NextResponse.json(uberStore);
            }
        }

        // Fallback to local JSON data
        const store = await getStoreData();
        return NextResponse.json(store);
    } catch (error) {
        console.error('Error fetching store:', error);
        return NextResponse.json(
            { error: 'Failed to fetch store data' },
            { status: 500 }
        );
    }
}
