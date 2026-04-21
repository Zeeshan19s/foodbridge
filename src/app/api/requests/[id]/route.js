import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import FoodRequest from '@/models/FoodRequest';
import FoodListing from '@/models/FoodListing';
import Delivery from '@/models/Delivery';
import Notification from '@/models/Notification';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';

export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!['accepted', 'declined'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const foodRequest = await FoodRequest.findById(id).populate('foodListing');
    if (!foodRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    // Only the donor who owns the listing or admin can accept/decline
    if (foodRequest.foodListing.donor.toString() !== user.userId && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    foodRequest.status = status;
    await foodRequest.save();

    if (status === 'accepted') {
      await FoodListing.findByIdAndUpdate(foodRequest.foodListing._id, { status: 'assigned' });

      // Decline other pending requests for same listing
      await FoodRequest.updateMany(
        { foodListing: foodRequest.foodListing._id, _id: { $ne: id }, status: 'pending' },
        { status: 'declined' }
      );

      // Find an available volunteer
      const volunteer = await User.findOne({ role: 'volunteer', isVerified: true });

      // Auto-create delivery
      const deliveryCount = await Delivery.countDocuments();
      const deliveryId = `DEL-${(1000 + deliveryCount + 1).toString()}`;

      const delivery = await Delivery.create({
        deliveryId,
        foodListing: foodRequest.foodListing._id,
        foodRequest: foodRequest._id,
        donor: foodRequest.foodListing.donor,
        ngo: foodRequest.ngo,
        volunteer: volunteer?._id || null,
        status: volunteer ? 'assigned' : 'pending',
        timeline: [
          { status: 'Food Listing Created', timestamp: foodRequest.foodListing.createdAt, note: 'Donor listed food' },
          { status: 'Request Accepted', timestamp: new Date(), note: `Request from NGO accepted` },
          ...(volunteer ? [{ status: 'Volunteer Assigned', timestamp: new Date(), note: `Assigned to ${volunteer.name}` }] : []),
        ],
      });

      // Notify NGO
      await Notification.create({
        user: foodRequest.ngo,
        title: 'Request Accepted! 🎉',
        message: `Your request for "${foodRequest.foodListing.name}" has been accepted. Delivery ID: ${deliveryId}`,
        type: 'request_accepted',
        link: '/tracking',
      });

      // Notify volunteer if assigned
      if (volunteer) {
        await Notification.create({
          user: volunteer._id,
          title: 'New Delivery Task',
          message: `You have been assigned to deliver "${foodRequest.foodListing.name}". Delivery ID: ${deliveryId}`,
          type: 'delivery_assigned',
          link: '/dashboard/volunteer',
        });
      }

      return NextResponse.json({
        request: foodRequest,
        delivery,
        message: 'Request accepted and delivery created',
      });
    } else {
      // Declined — set listing back to available
      await FoodListing.findByIdAndUpdate(foodRequest.foodListing._id, { status: 'available' });

      await Notification.create({
        user: foodRequest.ngo,
        title: 'Request Declined',
        message: `Your request for "${foodRequest.foodListing.name}" was declined.`,
        type: 'request_declined',
        link: '/browse',
      });

      return NextResponse.json({ request: foodRequest, message: 'Request declined' });
    }
  } catch (error) {
    console.error('Request PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
