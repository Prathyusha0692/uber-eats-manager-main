import { NextRequest, NextResponse } from 'next/server';
import { getOrdersData, updateOrderStatus } from '@/lib/data-store';
import { updateOrderStatusInUber, isUberAPIConfigured } from '@/lib/uber-client';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const orders = await getOrdersData();
        const order = orders.find(o => o.order_id === id);

        if (!order) {
            return NextResponse.json(
                { error: 'Order not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(order);
    } catch (error) {
        console.error('Error fetching order:', error);
        return NextResponse.json(
            { error: 'Failed to fetch order' },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { status } = body;

        if (!status) {
            return NextResponse.json(
                { error: 'Missing required field: status' },
                { status: 400 }
            );
        }

        // Update in Uber API if configured
        if (isUberAPIConfigured()) {
            await updateOrderStatusInUber(id, status);
        }

        // Update in local storage
        const updatedOrder = await updateOrderStatus(id, status);

        if (!updatedOrder) {
            return NextResponse.json(
                { error: 'Order not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(updatedOrder);
    } catch (error) {
        console.error('Error updating order:', error);
        return NextResponse.json(
            { error: 'Failed to update order' },
            { status: 500 }
        );
    }
}
