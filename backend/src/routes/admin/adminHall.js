import express from 'express';
import {
  getAllHallsAdmin,
  createHall,
  updateHall,
  toggleHallStatus,
  deleteHall,
} from '../../controllers/admin/adminHallController.js';
import { protect, adminOnly } from '../../middleware/auth.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', getAllHallsAdmin);
router.post('/', createHall);
router.put('/:id', updateHall);
router.patch('/:id/status', toggleHallStatus);
router.delete('/:id', deleteHall);

export default router;
