import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import FoodListing from '@/models/FoodListing';
import FoodRequest from '@/models/FoodRequest';
import Delivery from '@/models/Delivery';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    await dbConnect();
    const user = await getCurrentUser();

    // Public stats (for landing page)
    const totalDonations = await FoodListing.countDocuments();
    const totalDelivered = await FoodListing.countDocuments({ status: 'delivered' });
    const totalNGOs = await User.countDocuments({ role: 'ngo' });
    const totalVolunteers = await User.countDocuments({ role: 'volunteer' });
    const totalUsers = await User.countDocuments();
    const totalDeliveries = await Delivery.countDocuments();

    // Sum up total KGs
    const kgResult = await FoodListing.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, totalQty: { $sum: '$quantity' } } },
    ]);
    const totalKgSaved = kgResult.length > 0 ? kgResult[0].totalQty : 0;

    const publicStats = {
      totalDonations,
      totalDelivered,
      totalNGOs,
      totalVolunteers,
      totalUsers,
      totalDeliveries,
      totalKgSaved,
    };

    // Role-specific stats
    let roleStats = {};
    if (user) {
      if (user.role === 'donor') {
        roleStats = {
          myListings: await FoodListing.countDocuments({ donor: user.userId }),
          activeListings: await FoodListing.countDocuments({ donor: user.userId, status: { $in: ['available', 'requested'] } }),
          deliveredListings: await FoodListing.countDocuments({ donor: user.userId, status: 'delivered' }),
          pendingRequests: await FoodRequest.countDocuments({
            foodListing: { $in: (await FoodListing.find({ donor: user.userId }).select('_id')).map(l => l._id) },
            status: 'pending',
          }),
        };
      } else if (user.role === 'ngo') {
        roleStats = {
          myRequests: await FoodRequest.countDocuments({ ngo: user.userId }),
          acceptedRequests: await FoodRequest.countDocuments({ ngo: user.userId, status: 'accepted' }),
          pendingRequests: await FoodRequest.countDocuments({ ngo: user.userId, status: 'pending' }),
          deliveriesReceived: await Delivery.countDocuments({ ngo: user.userId, status: { $in: ['delivered', 'verified'] } }),
        };
      } else if (user.role === 'volunteer') {
        roleStats = {
          totalDeliveries: await Delivery.countDocuments({ volunteer: user.userId }),
          completedDeliveries: await Delivery.countDocuments({ volunteer: user.userId, status: { $in: ['delivered', 'verified'] } }),
          activeDeliveries: await Delivery.countDocuments({ volunteer: user.userId, status: { $in: ['assigned', 'picked_up', 'in_transit'] } }),
        };
      } else if (user.role === 'admin') {
        roleStats = {
          totalUsers,
          activeListings: await FoodListing.countDocuments({ status: 'available' }),
          pendingVerifications: await FoodListing.countDocuments({ status: 'available' }),
          todayDeliveries: await Delivery.countDocuments({
            createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
          }),
          completedDeliveries: await Delivery.countDocuments({ status: { $in: ['delivered', 'verified'] } }),
        };
      }
    }

    return NextResponse.json({ publicStats, roleStats });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
