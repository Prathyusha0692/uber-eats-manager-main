import { NextRequest, NextResponse } from 'next/server';
import { getMenuData, saveMenuData, addMenuItem } from '@/lib/data-store';
import { fetchMenuFromUber, isUberAPIConfigured, addMenuItemToUber } from '@/lib/uber-client';
import { MenuItem } from '@/lib/types';

export async function GET() {
    try {
        // Try to fetch from Uber API first
        if (isUberAPIConfigured()) {
            const uberMenu = await fetchMenuFromUber();
            if (uberMenu) {
                // Save to local storage for caching
                await saveMenuData(uberMenu);
                return NextResponse.json(uberMenu);
            }
        }

        // Fallback to local JSON data
        const menu = await getMenuData();
        return NextResponse.json(menu);
    } catch (error) {
        console.error('Error fetching menu:', error);
        return NextResponse.json(
            { error: 'Failed to fetch menu data' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate required fields
        if (!body.name || !body.price || !body.category) {
            return NextResponse.json(
                { error: 'Missing required fields: name, price, category' },
                { status: 400 }
            );
        }

        const newItem: MenuItem = {
            id: `item_${Date.now()}`,
            name: body.name,
            description: body.description || '',
            price: parseFloat(body.price),
            currency: body.currency || 'USD',
            category: body.category,
            is_available: body.is_available !== false,
            image_url: body.image_url || ''
        };

        // Add to local storage
        const item = await addMenuItem(newItem);

        // Sync with Uber (or Mock in Demo Mode)
        if (isUberAPIConfigured()) {
            await addMenuItemToUber(newItem);
        }

        return NextResponse.json(item, { status: 201 });
    } catch (error) {
        console.error('Error creating menu item:', error);
        return NextResponse.json(
            { error: 'Failed to create menu item' },
            { status: 500 }
        );
    }
}
