import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import FoodListing from '@/models/FoodListing';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const listing = await FoodListing.findById(id).populate('donor', 'name avatar organization email phone');

    if (!listing) {
      return NextResponse.json({ error: 'Food listing not found' }, { status: 404 });
    }

    return NextResponse.json({ listing });
  } catch (error) {
    console.error('Food GET by ID error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const listing = await FoodListing.findById(id);

    if (!listing) {
      return NextResponse.json({ error: 'Food listing not found' }, { status: 404 });
    }

    if (listing.donor.toString() !== user.userId && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const updated = await FoodListing.findByIdAndUpdate(id, body, { new: true })
      .populate('donor', 'name avatar organization');

    return NextResponse.json({ listing: updated, message: 'Listing updated' });
  } catch (error) {
    console.error('Food PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const listing = await FoodListing.findById(id);

    if (!listing) {
      return NextResponse.json({ error: 'Food listing not found' }, { status: 404 });
    }

    if (listing.donor.toString() !== user.userId && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await FoodListing.findByIdAndDelete(id);

    return NextResponse.json({ message: 'Listing deleted' });
  } catch (error) {
    console.error('Food DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
