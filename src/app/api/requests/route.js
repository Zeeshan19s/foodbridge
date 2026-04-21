import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import FoodRequest from '@/models/FoodRequest';
import FoodListing from '@/models/FoodListing';
import Notification from '@/models/Notification';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query = {};
    if (user.role === 'ngo') {
      query.ngo = user.userId;
    } else if (user.role === 'donor') {
      const donorListings = await FoodListing.find({ donor: user.userId }).select('_id');
      query.foodListing = { $in: donorListings.map(l => l._id) };
    }
    if (status) query.status = status;

    const requests = await FoodRequest.find(query)
      .populate({
        path: 'foodListing',
        populate: { path: 'donor', select: 'name avatar organization' }
      })
      .populate('ngo', 'name avatar organization')
      .sort({ createdAt: -1 });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error('Request GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'ngo' && user.role !== 'admin') {
      return NextResponse.json({ error: 'Only NGOs can request food' }, { status: 403 });
    }

    await dbConnect();
    const body = await request.json();
    const { foodListingId, message } = body;

    if (!foodListingId) {
      return NextResponse.json({ error: 'Food listing ID is required' }, { status: 400 });
    }

    const listing = await FoodListing.findById(foodListingId);
    if (!listing) {
      return NextResponse.json({ error: 'Food listing not found' }, { status: 404 });
    }
    if (listing.status !== 'available') {
      return NextResponse.json({ error: 'Food listing is no longer available' }, { status: 400 });
    }

    const existingRequest = await FoodRequest.findOne({
      foodListing: foodListingId,
      ngo: user.userId,
      status: 'pending',
    });
    if (existingRequest) {
      return NextResponse.json({ error: 'You already have a pending request for this listing' }, { status: 400 });
    }

    const foodRequest = await FoodRequest.create({
      foodListing: foodListingId,
      ngo: user.userId,
      message: message || '',
    });

    await FoodListing.findByIdAndUpdate(foodListingId, { status: 'requested' });

    // Notify the donor
    await Notification.create({
      user: listing.donor,
      title: 'New Food Request',
      message: `${user.name || user.organization} has requested your listing "${listing.name}"`,
      type: 'request_received',
      link: '/dashboard/donor',
    });

    const populated = await FoodRequest.findById(foodRequest._id)
      .populate({ path: 'foodListing', populate: { path: 'donor', select: 'name avatar organization' } })
      .populate('ngo', 'name avatar organization');

    return NextResponse.json({ request: populated, message: 'Request sent successfully' }, { status: 201 });
  } catch (error) {
    console.error('Request POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
