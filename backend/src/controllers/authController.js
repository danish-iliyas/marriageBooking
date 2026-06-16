import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Otp from '../models/Otp.js';

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// POST /api/auth/send-otp
export const sendOtp = async (req, res, next) => {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit mobile number' });
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.deleteMany({ mobile });
    await Otp.create({ mobile, otp, expiresAt });

    // DEV: log OTP to console (replace with SMS service later)
    console.log(`OTP for ${mobile}: ${otp}`);

    res.json({ success: true, message: 'OTP sent successfully' });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/verify-otp
export const verifyOtp = async (req, res, next) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({ success: false, message: 'Mobile and OTP are required' });
    }

    const otpRecord = await Otp.findOne({ mobile });

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'OTP expired or not found. Request a new one.' });
    }

    if (otpRecord.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    if (otpRecord.expiresAt < new Date()) {
      await Otp.deleteMany({ mobile });
      return res.status(400).json({ success: false, message: 'OTP has expired. Request a new one.' });
    }

    await Otp.deleteMany({ mobile });

    let user = await User.findOne({ mobile }).populate('role');
    const isNewUser = !user;

    if (!user) {
      const userRole = await Role.findOne({ name: 'user' });
      user = await User.create({ mobile, role: userRole._id });
      user = await user.populate('role');
    }

    const token = generateToken(user);

    res.json({
      success: true,
      isNewUser,
      isProfileComplete: !!user.name,
      token,
      user: {
        id: user._id,
        name: user.name,
        mobile: user.mobile,
        role: user.role.name,
        profilePic: user.profilePic,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/create-profile  (protected) — called once after OTP for new users
export const createProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name: name.trim(), email },
      { new: true, runValidators: true }
    ).populate('role');

    res.json({
      success: true,
      isProfileComplete: true,
      user: {
        id: user._id,
        name: user.name,
        mobile: user.mobile,
        email: user.email,
        role: user.role.name,
        profilePic: user.profilePic,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/profile  (protected)
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('role').select('-__v');
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/profile  (protected)
export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    ).populate('role');

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/admin-login  (email + password for admin panel)
export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    // Find user by email and explicitly select password field
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('role');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check if user has admin role
    if (user.role?.name !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied. Admin accounts only.' });
    }

    // Check if password is set
    if (!user.password) {
      return res.status(401).json({ success: false, message: 'Password not set. Contact super admin.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        mobile: user.mobile,
        email: user.email,
        role: user.role.name,
        profilePic: user.profilePic,
      },
    });
  } catch (error) {
    next(error);
  }
};
