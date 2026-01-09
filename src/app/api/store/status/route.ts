import { NextRequest, NextResponse } from 'next/server';
import { getStoreData, saveStoreData } from '@/lib/data-store';
import { updateStoreStatusInUber, isUberAPIConfigured } from '@/lib/uber-client';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { status } = body;

        if (!status || !['ONLINE', 'OFFLINE', 'PAUSED'].includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status. Must be ONLINE, OFFLINE, or PAUSED' },
                { status: 400 }
            );
        }

        // Get current store data
        const store = await getStoreData();

        // Update status
        store.status = status;

        // Try to update in Uber API if configured
        if (isUberAPIConfigured()) {
            await updateStoreStatusInUber(status);
        }

        // Save to local storage
        await saveStoreData(store);

        return NextResponse.json(store);
    } catch (error) {
        console.error('Error updating store status:', error);
        return NextResponse.json(
            { error: 'Failed to update store status' },
            { status: 500 }
        );
    }
}
