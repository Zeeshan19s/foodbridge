import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import FoodListing from '@/models/FoodListing';
import FoodRequest from '@/models/FoodRequest';
import Delivery from '@/models/Delivery';
import Notification from '@/models/Notification';
import { hashPassword } from '@/lib/auth';

async function runSeed() {
  await dbConnect();

  // Clear existing data
  await User.deleteMany({});
  await FoodListing.deleteMany({});
  await FoodRequest.deleteMany({});
  await Delivery.deleteMany({});
  await Notification.deleteMany({});

  const pw = await hashPassword('password123');
  const hours = (h) => { const d = new Date(); d.setHours(d.getHours() + h); return d; };

  // ── Users ──────────────────────────────────────────────────────────────────
  const admin = await User.create({
    name: 'Pruthviraj Mule', email: 'admin@foodbridge.com', password: pw,
    role: 'admin', organization: 'FoodBridge Platform', phone: '+91 98765 43210',
    address: 'Pune, Maharashtra', isVerified: true,
  });

  const donor1 = await User.create({
    name: 'Raj Kumar', email: 'donor@foodbridge.com', password: pw,
    role: 'donor', organization: 'Green Fresh Restaurant', phone: '+91 98765 43211',
    address: 'Kothrud, Pune', isVerified: true,
  });

  const donor2 = await User.create({
    name: 'City Hotel', email: 'hotel@foodbridge.com', password: pw,
    role: 'donor', organization: 'City Hotel', phone: '+91 98765 43212',
    address: 'Baner, Pune', isVerified: true,
  });

  const donor3 = await User.create({
    name: 'Baker Street', email: 'baker@foodbridge.com', password: pw,
    role: 'donor', organization: "Baker's Best", phone: '+91 98765 43213',
    address: 'FC Road, Pune', isVerified: true,
  });

  const ngo1 = await User.create({
    name: 'Priya Sharma', email: 'ngo@foodbridge.com', password: pw,
    role: 'ngo', organization: 'Hope Foundation', phone: '+91 98765 43214',
    address: 'Shivajinagar, Pune', isVerified: true,
  });

  const ngo2 = await User.create({
    name: 'Seva Ashram', email: 'seva@foodbridge.com', password: pw,
    role: 'ngo', organization: 'Seva Ashram', phone: '+91 98765 43215',
    address: 'Camp, Pune', isVerified: true,
  });

  const vol1 = await User.create({
    name: 'Amit Singh', email: 'volunteer@foodbridge.com', password: pw,
    role: 'volunteer', phone: '+91 98765 43216',
    address: 'Hadapsar, Pune', isVerified: true,
  });

  const vol2 = await User.create({
    name: 'Neha Patel', email: 'neha@foodbridge.com', password: pw,
    role: 'volunteer', phone: '+91 98765 43217',
    address: 'Viman Nagar, Pune', isVerified: true,
  });

  // ── Food listings ──────────────────────────────────────────────────────────
  const food1 = await FoodListing.create({
    donor: donor1._id, name: 'Dal Makhani + Rice', category: 'Cooked Meals',
    quantity: 40, unit: 'Servings', expiryDate: hours(4), address: 'Kothrud, Pune',
    description: 'Fresh dal makhani with steamed rice. No allergens. Packed in containers.',
    status: 'available',
  });

  const food2 = await FoodListing.create({
    donor: donor2._id, name: 'Assorted Sandwiches', category: 'Packaged Food',
    quantity: 30, unit: 'Boxes', expiryDate: hours(18), address: 'Baner, Pune',
    description: 'Veg and non-veg sandwich boxes. Contains dairy and gluten.',
    status: 'available',
  });

  await FoodListing.create({
    donor: donor1._id, name: 'Mixed Salad Packs', category: 'Fresh Produce',
    quantity: 20, unit: 'Pieces', expiryDate: hours(20), address: 'Baner, Pune',
    description: 'Fresh mixed salad packs with dressing.',
    status: 'available',
  });

  await FoodListing.create({
    donor: donor3._id, name: 'Bakery Items & Pastries', category: 'Bakery Items',
    quantity: 40, unit: 'Pieces', expiryDate: hours(3), address: 'FC Road, Pune',
    description: 'Assorted pastries, croissants, and bread rolls. Contains gluten and dairy.',
    status: 'available',
  });

  await FoodListing.create({
    donor: donor1._id, name: 'Packed Tiffin Meals', category: 'Cooked Meals',
    quantity: 25, unit: 'Pieces', expiryDate: hours(5), address: 'Shivajinagar, Pune',
    description: 'Home-style tiffin meals with roti, sabzi, and rice.',
    status: 'available',
  });

  await FoodListing.create({
    donor: donor2._id, name: 'Mixed Salad & Fruits', category: 'Fresh Produce',
    quantity: 15, unit: 'KG', expiryDate: hours(24), address: 'Camp, Pune',
    description: 'Fresh seasonal fruits and green salad.',
    status: 'available',
  });

  await FoodListing.create({
    donor: donor2._id, name: 'Pasta & Italian Meals', category: 'Cooked Meals',
    quantity: 35, unit: 'Servings', expiryDate: hours(6), address: 'Koregaon Park, Pune',
    description: 'Fresh pasta with marinara sauce.',
    status: 'available',
  });

  // Completed delivery history
  const food8 = await FoodListing.create({
    donor: donor1._id, name: 'Bread Loaves', category: 'Bakery Items',
    quantity: 12, unit: 'Pieces', expiryDate: hours(2), address: 'FC Road, Pune',
    description: 'Fresh bread loaves from morning batch.',
    status: 'delivered',
  });

  // Active in-transit delivery (demo for tracking page)
  const food9 = await FoodListing.create({
    donor: donor1._id, name: 'Biryani', category: 'Cooked Meals',
    quantity: 60, unit: 'Servings', expiryDate: hours(5), address: 'Kothrud, Pune',
    description: 'Veg biryani with raita. No allergens.',
    status: 'assigned',
  });

  // ── Requests ───────────────────────────────────────────────────────────────
  const request1 = await FoodRequest.create({
    foodListing: food9._id, ngo: ngo1._id, status: 'accepted',
    message: 'We need this for our evening meal program.',
  });

  const request2 = await FoodRequest.create({
    foodListing: food8._id, ngo: ngo2._id, status: 'accepted',
    message: 'For breakfast program.',
  });

  // Pending request so donor dashboard shows something
  await FoodRequest.create({
    foodListing: food1._id, ngo: ngo1._id, status: 'pending',
    message: 'Requesting for our daily feeding drive.',
  });

  await FoodRequest.create({
    foodListing: food2._id, ngo: ngo2._id, status: 'pending',
    message: 'Our shelter needs these for 30 residents.',
  });

  // ── Deliveries (timeline uses enum status values) ───────────────────────────
  await Delivery.create({
    deliveryId: 'DEL-1024',
    foodListing: food9._id,
    foodRequest: request1._id,
    donor: donor1._id,
    ngo: ngo1._id,
    volunteer: vol1._id,
    status: 'in_transit',
    timeline: [
      { status: 'pending',    timestamp: new Date(Date.now() - 3600000 * 3), note: 'Donor listed biryani' },
      { status: 'assigned',   timestamp: new Date(Date.now() - 3600000 * 2), note: 'Hope Foundation request accepted' },
      { status: 'assigned',   timestamp: new Date(Date.now() - 3600000 * 1.5), note: 'Assigned to Amit Singh' },
      { status: 'picked_up',  timestamp: new Date(Date.now() - 1800000), note: 'Picked up from Kothrud' },
      { status: 'in_transit', timestamp: new Date(Date.now() - 600000), note: 'On the way to Hope Foundation' },
    ],
  });

  await Delivery.create({
    deliveryId: 'DEL-1023',
    foodListing: food8._id,
    foodRequest: request2._id,
    donor: donor1._id,
    ngo: ngo2._id,
    volunteer: vol1._id,
    status: 'verified',
    timeline: [
      { status: 'pending',    timestamp: new Date(Date.now() - 86400000), note: 'Bread listed' },
      { status: 'assigned',   timestamp: new Date(Date.now() - 82800000), note: 'Seva Ashram request accepted' },
      { status: 'assigned',   timestamp: new Date(Date.now() - 79200000), note: 'Assigned to Amit Singh' },
      { status: 'picked_up',  timestamp: new Date(Date.now() - 75600000), note: 'Picked up from FC Road' },
      { status: 'in_transit', timestamp: new Date(Date.now() - 72000000), note: 'On the way' },
      { status: 'delivered',  timestamp: new Date(Date.now() - 68400000), note: 'Delivered to Seva Ashram' },
      { status: 'verified',   timestamp: new Date(Date.now() - 64800000), note: 'All good, fresh bread' },
    ],
  });

  // ── Notifications ──────────────────────────────────────────────────────────
  await Notification.create([
    {
      user: donor1._id, title: 'New Food Request',
      message: 'Hope Foundation has requested your "Dal Makhani + Rice" listing',
      type: 'request_received', link: '/dashboard/donor', read: false,
    },
    {
      user: donor1._id, title: 'Delivery Completed ✅',
      message: 'Your bread loaves were delivered and verified by Seva Ashram',
      type: 'delivery_update', link: '/tracking', read: true,
    },
    {
      user: ngo1._id, title: 'Request Accepted 🎉',
      message: 'Your biryani request was accepted! Delivery ID: DEL-1024',
      type: 'request_accepted', link: '/tracking', read: false,
    },
    {
      user: ngo1._id, title: 'Delivery In Transit 🚚',
      message: 'Biryani is on its way! Delivery ID: DEL-1024',
      type: 'delivery_update', link: '/tracking', read: false,
    },
    {
      user: vol1._id, title: 'New Delivery Task',
      message: 'You have been assigned to deliver Biryani. Delivery ID: DEL-1024',
      type: 'delivery_assigned', link: '/dashboard/volunteer', read: false,
    },
    {
      user: admin._id, title: 'Platform Ready',
      message: 'FoodBridge seeded with demo data: 9 listings, 8 users, 2 deliveries',
      type: 'system', link: '/dashboard/admin', read: false,
    },
  ]);

  return {
    users: 8,
    foodListings: 9,
    requests: 4,
    deliveries: 2,
    notifications: 6,
  };
}

// GET — so visiting /api/seed in browser works
export async function GET() {
  try {
    const data = await runSeed();
    return NextResponse.json({
      message: '✅ Database seeded successfully!',
      data,
      credentials: {
        admin:     { email: 'admin@foodbridge.com',     password: 'password123' },
        donor:     { email: 'donor@foodbridge.com',     password: 'password123' },
        ngo:       { email: 'ngo@foodbridge.com',       password: 'password123' },
        volunteer: { email: 'volunteer@foodbridge.com', password: 'password123' },
      },
      hint: 'Go to /auth/login and use one-click demo buttons to sign in.',
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
