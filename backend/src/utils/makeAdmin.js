// Run once: node src/utils/makeAdmin.js <mobile>
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Role from '../models/Role.js';

const mobile = process.argv[2];
if (!mobile) {
  console.error('Usage: node src/utils/makeAdmin.js <mobile>');
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);

const adminRole = await Role.findOne({ name: 'admin' });
const user = await User.findOneAndUpdate(
  { mobile },
  { role: adminRole._id },
  { new: true }
).populate('role');

if (!user) {
  console.error('User not found');
} else {
  console.log(`${user.mobile} is now ${user.role.name}`);
}

await mongoose.disconnect();
