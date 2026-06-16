import express from 'express';
import {
  getAllCitiesAdmin,
  createCity,
  updateCity,
  toggleCityStatus,
  deleteCity,
} from '../../controllers/admin/adminCityController.js';
import { protect, adminOnly } from '../../middleware/auth.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', getAllCitiesAdmin);
router.post('/', createCity);
router.put('/:id', updateCity);
router.patch('/:id/status', toggleCityStatus);
router.delete('/:id', deleteCity);

export default router;
