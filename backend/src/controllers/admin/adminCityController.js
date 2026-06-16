import City from '../../models/City.js';
import Hall from '../../models/Hall.js';

// POST /api/admin/cities
export const createCity = async (req, res, next) => {
  try {
    const { name, state, image, isPopular } = req.body;

    if (!name || !state) {
      return res.status(400).json({ success: false, message: 'Name and state are required' });
    }

    const city = await City.create({ name, state, image, isPopular });
    res.status(201).json({ success: true, city });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'City already exists' });
    }
    next(error);
  }
};

// GET /api/admin/cities  (admin sees all — active + inactive)
export const getAllCitiesAdmin = async (req, res, next) => {
  try {
    const cities = await City.find().sort({ isPopular: -1, name: 1 });

    const citiesWithCount = await Promise.all(
      cities.map(async (city) => {
        const hallCount = await Hall.countDocuments({ city: city._id });
        return { ...city.toObject(), hallCount };
      })
    );

    res.json({ success: true, cities: citiesWithCount });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/cities/:id
export const updateCity = async (req, res, next) => {
  try {
    const { name, state, image, isPopular } = req.body;
    const city = await City.findByIdAndUpdate(
      req.params.id,
      { name, state, image, isPopular },
      { new: true, runValidators: true }
    );

    if (!city) return res.status(404).json({ success: false, message: 'City not found' });
    res.json({ success: true, city });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/cities/:id/status
export const toggleCityStatus = async (req, res, next) => {
  try {
    const city = await City.findById(req.params.id);
    if (!city) return res.status(404).json({ success: false, message: 'City not found' });

    city.isActive = !city.isActive;
    await city.save();

    res.json({ success: true, message: `City ${city.isActive ? 'activated' : 'deactivated'}`, city });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/cities/:id
export const deleteCity = async (req, res, next) => {
  try {
    const hallCount = await Hall.countDocuments({ city: req.params.id });
    if (hallCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete — ${hallCount} hall(s) exist in this city`,
      });
    }

    const city = await City.findByIdAndDelete(req.params.id);
    if (!city) return res.status(404).json({ success: false, message: 'City not found' });

    res.json({ success: true, message: 'City deleted' });
  } catch (error) {
    next(error);
  }
};
