import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  mobile: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    // auto-delete document after expiry
    index: { expires: 0 },
  },
});

export default mongoose.model('Otp', otpSchema);
