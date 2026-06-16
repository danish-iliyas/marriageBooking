import express from 'express';
import { getHalls, getHallById, getHallImages, getHallReviews } from '../controllers/hallController.js';

const router = express.Router();

router.get('/', getHalls);
router.get('/:id', getHallById);
router.get('/:id/images', getHallImages);
router.get('/:id/reviews', getHallReviews);

export default router;
