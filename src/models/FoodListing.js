import mongoose from 'mongoose';

const FoodListingSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Food name is required'],
    trim: true,
  },
  category: {
    type: String,
    enum: ['Cooked Meals', 'Packaged Food', 'Fresh Produce', 'Bakery Items', 'Beverages'],
    required: [true, 'Category is required'],
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: 1,
  },
  unit: {
    type: String,
    enum: ['Servings', 'KG', 'Pieces', 'Boxes', 'Liters'],
    default: 'Servings',
  },
  expiryDate: {
    type: Date,
    required: [true, 'Expiry date is required'],
  },
  address: {
    type: String,
    required: [true, 'Pickup address is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['available', 'requested', 'assigned', 'picked_up', 'delivered', 'expired', 'cancelled'],
    default: 'available',
  },
}, {
  timestamps: true,
});

FoodListingSchema.index({ status: 1, category: 1 });
FoodListingSchema.index({ donor: 1 });
FoodListingSchema.index({ expiryDate: 1 });

const FoodListing = mongoose.models.FoodListing || mongoose.model('FoodListing', FoodListingSchema);

export default FoodListing;
