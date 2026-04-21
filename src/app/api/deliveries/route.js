import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Delivery from '@/models/Delivery';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request) {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const deliveryId = searchParams.get('deliveryId');

    let query = {};
    if (deliveryId) {
      query.deliveryId = deliveryId;
    } else if (user) {
      if (user.role === 'volunteer') query.volunteer = user.userId;
      else if (user.role === 'donor') query.donor = user.userId;
      else if (user.role === 'ngo') query.ngo = user.userId;
    }
    if (status) query.status = status;

    const deliveries = await Delivery.find(query)
      .populate('foodListing', 'name category quantity unit image address')
      .populate('donor', 'name avatar organization')
      .populate('ngo', 'name avatar organization')
      .populate('volunteer', 'name avatar')
      .sort({ createdAt: -1 });

    return NextResponse.json({ deliveries });
  } catch (error) {
    console.error('Delivery GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
