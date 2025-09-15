import { NextRequest, NextResponse } from 'next/server';
import { storeQueries } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get('lat') || '0');
    const lng = parseFloat(searchParams.get('lng') || '0');
    const radius = parseFloat(searchParams.get('radius') || '50'); // km
    const limit = parseInt(searchParams.get('limit') || '10');
    const q = searchParams.get('q') || '';

    if (!lat || !lng) {
      return NextResponse.json(
        { error: 'Latitude and longitude are required' },
        { status: 400 }
      );
    }

    const stores = storeQueries.findNearby.all(lat, lng, lat, radius, limit);

    // Filter by query if provided
    const filteredStores = q 
      ? stores.filter((store: any) => 
          store.name.toLowerCase().includes(q.toLowerCase()) ||
          store.address.toLowerCase().includes(q.toLowerCase())
        )
      : stores;

    // Parse JSON fields
    const processedStores = filteredStores.map((store: any) => ({
      ...store,
      stock: JSON.parse(store.stock || '[]'),
      distance: Math.round(store.distance * 100) / 100 // Round to 2 decimal places
    }));

    return NextResponse.json({
      success: true,
      stores: processedStores,
      count: processedStores.length
    });

  } catch (error) {
    console.error('Error in stores API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}