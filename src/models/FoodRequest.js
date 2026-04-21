import mongoose from 'mongoose';

const FoodRequestSchema = new mongoose.Schema({
  foodListing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodListing',
    required: true,
  },
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'pending',
  },
  message: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

FoodRequestSchema.index({ foodListing: 1, ngo: 1 });
FoodRequestSchema.index({ status: 1 });

const FoodRequest = mongoose.models.FoodRequest || mongoose.model('FoodRequest', FoodRequestSchema);

export default FoodRequest;
