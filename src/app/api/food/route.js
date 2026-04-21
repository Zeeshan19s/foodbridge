import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import FoodListing from '@/models/FoodListing';
import Notification from '@/models/Notification';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const donor = searchParams.get('donor');
    const limit = parseInt(searchParams.get('limit')) || 50;

    const query = {};
    if (category && category !== 'All') query.category = category;
    if (status) query.status = status;
    if (donor) query.donor = donor;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    const listings = await FoodListing.find(query)
      .populate('donor', 'name avatar organization')
      .sort({ createdAt: -1 })
      .limit(limit);

    return NextResponse.json({ listings });
  } catch (error) {
    console.error('Food GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'donor' && user.role !== 'admin') {
      return NextResponse.json({ error: 'Only donors can create listings' }, { status: 403 });
    }

    await dbConnect();
    const body = await request.json();
    const { name, category, quantity, unit, expiryDate, address, description, image } = body;

    if (!name || !category || !quantity || !expiryDate || !address) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const listing = await FoodListing.create({
      donor: user.userId,
      name,
      category,
      quantity,
      unit: unit || 'Servings',
      expiryDate: new Date(expiryDate),
      address,
      description: description || '',
      image: image || '',
      status: 'available',
    });

    const populated = await FoodListing.findById(listing._id).populate('donor', 'name avatar organization');

    return NextResponse.json({ listing: populated, message: 'Food listing created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Food POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
