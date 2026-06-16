import mongoose from 'mongoose';

const hallSchema = new mongoose.Schema(
  {
    city: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'City',
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    address: {
      type: String,
      required: true,
    },
    lat: { type: Number },
    lng: { type: Number },
    phone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    capacity: {
      type: Number,
      required: true,
    },
    hallRent: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
    },
    advancePercent: {
      type: Number,
      default: 20,
    },
    securityDeposit: {
      type: Number,
      default: 0,
    },
    // Facilities
    hasAC: { type: Boolean, default: false },
    hasParking: { type: Boolean, default: false },
    hasGenerator: { type: Boolean, default: false },
    hasRooms: { type: Boolean, default: false },
    hasSecurity: { type: Boolean, default: false },
    hasWheelchairAccess: { type: Boolean, default: false },
    isIndoor: { type: Boolean, default: true },
    isOutdoor: { type: Boolean, default: false },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'pending'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Auto-generate slug from name before saving
hallSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now();
  }
  next();
});

export default mongoose.model('Hall', hallSchema);
