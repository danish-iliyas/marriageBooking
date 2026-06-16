import Hall from '../models/Hall.js';
import HallImage from '../models/HallImage.js';

// GET /api/halls?city=&minPrice=&maxPrice=&capacity=&ac=&parking=&sort=&page=&limit=
export const getHalls = async (req, res, next) => {
  try {
    const {
      city, minPrice, maxPrice, capacity,
      ac, parking, indoor, outdoor,
      sort = 'newest', page = 1, limit = 10,
    } = req.query;

    const filter = { status: 'active' };
    if (city) filter.city = city;
    if (minPrice || maxPrice) {
      filter.hallRent = {};
      if (minPrice) filter.hallRent.$gte = Number(minPrice);
      if (maxPrice) filter.hallRent.$lte = Number(maxPrice);
    }
    if (capacity) filter.capacity = { $gte: Number(capacity) };
    if (ac === 'true') filter.hasAC = true;
    if (parking === 'true') filter.hasParking = true;
    if (indoor === 'true') filter.isIndoor = true;
    if (outdoor === 'true') filter.isOutdoor = true;

    const sortMap = {
      price_asc: { hallRent: 1 },
      price_desc: { hallRent: -1 },
      rating: { rating: -1 },
      newest: { createdAt: -1 },
    };
    const sortOption = sortMap[sort] || { createdAt: -1 };
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Hall.countDocuments(filter);

    const halls = await Hall.find(filter)
      .populate('city', 'name state')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const hallsWithImage = await Promise.all(
      halls.map(async (hall) => {
        const coverImage = await HallImage.findOne({ hall: hall._id }).sort({ sortOrder: 1 });
        return { ...hall.toObject(), coverImage: coverImage?.imageUrl || '' };
      })
    );

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      halls: hallsWithImage,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/halls/:id
export const getHallById = async (req, res, next) => {
  try {
    const hall = await Hall.findOne({ _id: req.params.id, status: 'active' })
      .populate('city', 'name state');
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });

    const images = await HallImage.find({ hall: hall._id }).sort({ sortOrder: 1 });
    res.json({ success: true, hall: { ...hall.toObject(), images } });
  } catch (error) {
    next(error);
  }
};

// GET /api/halls/:id/images
export const getHallImages = async (req, res, next) => {
  try {
    const images = await HallImage.find({ hall: req.params.id }).sort({ sortOrder: 1 });
    res.json({ success: true, images });
  } catch (error) {
    next(error);
  }
};

// GET /api/halls/:id/reviews?limit=3
export const getHallReviews = async (req, res, next) => {
  try {
    // Reviews model built in Module 7 — placeholder for now
    res.json({ success: true, reviews: [], avgRating: 0, total: 0 });
  } catch (error) {
    next(error);
  }
};
