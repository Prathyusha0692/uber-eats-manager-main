import { NextRequest, NextResponse } from 'next/server';
import { getOrdersData, saveOrdersData } from '@/lib/data-store';
import { fetchOrdersFromUber, isUberAPIConfigured } from '@/lib/uber-client';

export async function GET(request: NextRequest) {
    try {
        // Get status filter from query params
        const searchParams = request.nextUrl.searchParams;
        const statusFilter = searchParams.get('status');

        // Try to fetch from Uber API first
        if (isUberAPIConfigured()) {
            const uberOrders = await fetchOrdersFromUber();
            if (uberOrders) {
                // Save to local storage for caching
                await saveOrdersData(uberOrders);

                // Apply filter if provided
                const filteredOrders = statusFilter
                    ? uberOrders.filter(o => o.status === statusFilter)
                    : uberOrders;

                return NextResponse.json(filteredOrders);
            }
        }

        // Fallback to local JSON data
        let orders = await getOrdersData();

        // Apply filter if provided
        if (statusFilter) {
            orders = orders.filter(o => o.status === statusFilter);
        }

        return NextResponse.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        return NextResponse.json(
            { error: 'Failed to fetch orders' },
            { status: 500 }
        );
    }
}
