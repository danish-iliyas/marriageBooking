import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import connectDB from './config/db.js';
import seedRoles from './utils/seedRoles.js';

// Public routes
import authRoutes from './routes/auth.js';
import cityRoutes from './routes/cities.js';
import hallRoutes from './routes/halls.js';

// Admin routes
import adminCityRoutes from './routes/admin/adminCity.js';
import adminHallRoutes from './routes/admin/adminHall.js';

import errorHandler from './middleware/errorHandler.js';

const app = express();

connectDB().then(() => seedRoles());

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Public
app.use('/api/auth', authRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/halls', hallRoutes);

// Admin
app.use('/api/admin/cities', adminCityRoutes);
app.use('/api/admin/halls', adminHallRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Marriage Booking API is running' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
