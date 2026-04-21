import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
  },
  phone: {
    type: String,
    trim: true,
  },
  role: {
    type: String,
    enum: ['donor', 'ngo', 'volunteer', 'admin'],
    default: 'donor',
  },
  organization: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  avatar: {
    type: String,
    default: '',
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Generate avatar initials before saving
// Mongoose 9 pre-save: use async/await (no next() callback)
UserSchema.pre('save', async function() {
  if (this.isModified('name') || !this.avatar) {
    const words = this.name.trim().split(/\s+/);
    this.avatar = words.length >= 2
      ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
      : this.name.substring(0, 2).toUpperCase();
  }
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

export default User;
