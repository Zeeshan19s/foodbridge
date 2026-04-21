import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Delivery from '@/models/Delivery';
import FoodListing from '@/models/FoodListing';
import Notification from '@/models/Notification';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;

    // Support both ObjectId and deliveryId (DEL-XXXX)
    let delivery;
    if (id.startsWith('DEL-')) {
      delivery = await Delivery.findOne({ deliveryId: id })
        .populate('foodListing', 'name category quantity unit image address expiryDate')
        .populate('donor', 'name avatar organization address')
        .populate('ngo', 'name avatar organization address')
        .populate('volunteer', 'name avatar phone');
    } else {
      delivery = await Delivery.findById(id)
        .populate('foodListing', 'name category quantity unit image address expiryDate')
        .populate('donor', 'name avatar organization address')
        .populate('ngo', 'name avatar organization address')
        .populate('volunteer', 'name avatar phone');
    }

    if (!delivery) {
      return NextResponse.json({ error: 'Delivery not found' }, { status: 404 });
    }

    return NextResponse.json({ delivery });
  } catch (error) {
    console.error('Delivery GET by ID error:', error);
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
    const body = await request.json();
    const { status, note } = body;

    const validStatuses = ['assigned', 'picked_up', 'in_transit', 'delivered', 'verified'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    let delivery;
    if (id.startsWith('DEL-')) {
      delivery = await Delivery.findOne({ deliveryId: id });
    } else {
      delivery = await Delivery.findById(id);
    }

    if (!delivery) {
      return NextResponse.json({ error: 'Delivery not found' }, { status: 404 });
    }

    // Authorization check
    const isVolunteer = delivery.volunteer?.toString() === user.userId;
    const isAdmin = user.role === 'admin';
    const isNGO = delivery.ngo.toString() === user.userId;

    if (!isVolunteer && !isAdmin && !isNGO) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const statusLabels = {
      assigned: 'Volunteer Assigned',
      picked_up: 'Food Picked Up',
      in_transit: 'In Transit',
      delivered: 'Delivered to NGO',
      verified: 'Quality Verified',
    };

    delivery.status = status;
    delivery.timeline.push({
      status: statusLabels[status],
      timestamp: new Date(),
      note: note || '',
    });
    await delivery.save();

    // Update food listing status
    if (status === 'picked_up' || status === 'in_transit') {
      await FoodListing.findByIdAndUpdate(delivery.foodListing, { status: 'picked_up' });
    } else if (status === 'delivered' || status === 'verified') {
      await FoodListing.findByIdAndUpdate(delivery.foodListing, { status: 'delivered' });
    }

    // Notify relevant parties
    const notifyUsers = [delivery.donor, delivery.ngo];
    if (delivery.volunteer) notifyUsers.push(delivery.volunteer);

    for (const uid of notifyUsers) {
      if (uid.toString() !== user.userId) {
        await Notification.create({
          user: uid,
          title: `Delivery Update: ${statusLabels[status]}`,
          message: `Delivery ${delivery.deliveryId} status updated to "${statusLabels[status]}"`,
          type: 'delivery_update',
          link: '/tracking',
        });
      }
    }

    return NextResponse.json({ delivery, message: 'Delivery status updated' });
  } catch (error) {
    console.error('Delivery PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
