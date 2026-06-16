import City from '../models/City.js';
import Hall from '../models/Hall.js';

// GET /api/cities
export const getCities = async (req, res, next) => {
  try {
    const cities = await City.find({ isActive: true }).sort({ isPopular: -1, name: 1 });

    const citiesWithCount = await Promise.all(
      cities.map(async (city) => {
        const hallCount = await Hall.countDocuments({ city: city._id, status: 'active' });
        return { ...city.toObject(), hallCount };
      })
    );

    res.json({ success: true, cities: citiesWithCount });
  } catch (error) {
    next(error);
  }
};

// GET /api/cities/:id
export const getCityById = async (req, res, next) => {
  try {
    const city = await City.findById(req.params.id);
    if (!city || !city.isActive) {
      return res.status(404).json({ success: false, message: 'City not found' });
    }
    const hallCount = await Hall.countDocuments({ city: city._id, status: 'active' });
    res.json({ success: true, city: { ...city.toObject(), hallCount } });
  } catch (error) {
    next(error);
  }
};
