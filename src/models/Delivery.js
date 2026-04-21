import mongoose from 'mongoose';

const TimelineEventSchema = new mongoose.Schema({
  status: String,
  timestamp: { type: Date, default: Date.now },
  note: String,
}, { _id: false });

const DeliverySchema = new mongoose.Schema({
  deliveryId: {
    type: String,
    required: true,
    unique: true,   // this already creates an index — do NOT call schema.index() again
  },
  foodListing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodListing',
    required: true,
  },
  foodRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodRequest',
    required: true,
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'verified'],
    default: 'pending',
  },
  timeline: [TimelineEventSchema],
}, {
  timestamps: true,
});

// Only these compound / non-unique indexes — deliveryId unique index is handled by the field above
DeliverySchema.index({ volunteer: 1, status: 1 });
DeliverySchema.index({ donor: 1 });
DeliverySchema.index({ ngo: 1 });

const Delivery = mongoose.models.Delivery || mongoose.model('Delivery', DeliverySchema);

export default Delivery;
