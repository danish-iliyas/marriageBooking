import express from 'express';
import { sendOtp, verifyOtp, createProfile, getProfile, updateProfile, adminLogin } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/admin-login', adminLogin);
router.post('/create-profile', protect, createProfile);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

export default router;
