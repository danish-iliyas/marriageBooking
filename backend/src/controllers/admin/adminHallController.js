import Hall from '../../models/Hall.js';
import HallImage from '../../models/HallImage.js';

// GET /api/admin/halls  (all statuses)
export const getAllHallsAdmin = async (req, res, next) => {
  try {
    const { city, status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (city) filter.city = city;
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Hall.countDocuments(filter);

    const halls = await Hall.find(filter)
      .populate('city', 'name state')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / Number(limit)), halls });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/halls
export const createHall = async (req, res, next) => {
  try {
    const {
      city, name, address, lat, lng, phone, email, description,
      capacity, hallRent, discount, advancePercent, securityDeposit,
      hasAC, hasParking, hasGenerator, hasRooms, hasSecurity,
      hasWheelchairAccess, isIndoor, isOutdoor,
    } = req.body;

    if (!city || !name || !address || !capacity || !hallRent) {
      return res.status(400).json({
        success: false,
        message: 'city, name, address, capacity and hallRent are required',
      });
    }

    const hall = await Hall.create({
      city, name, address, lat, lng, phone, email, description,
      capacity, hallRent, discount, advancePercent, securityDeposit,
      hasAC, hasParking, hasGenerator, hasRooms, hasSecurity,
      hasWheelchairAccess, isIndoor, isOutdoor,
      status: 'active',
    });

    res.status(201).json({ success: true, hall });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/halls/:id
export const updateHall = async (req, res, next) => {
  try {
    const hall = await Hall.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });
    res.json({ success: true, hall });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/halls/:id/status
export const toggleHallStatus = async (req, res, next) => {
  try {
    const hall = await Hall.findById(req.params.id);
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });

    const statusCycle = { active: 'inactive', inactive: 'active', pending: 'active' };
    hall.status = statusCycle[hall.status];
    await hall.save();

    res.json({ success: true, message: `Hall status changed to ${hall.status}`, hall });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/halls/:id
export const deleteHall = async (req, res, next) => {
  try {
    await HallImage.deleteMany({ hall: req.params.id });
    const hall = await Hall.findByIdAndDelete(req.params.id);
    if (!hall) return res.status(404).json({ success: false, message: 'Hall not found' });
    res.json({ success: true, message: 'Hall deleted' });
  } catch (error) {
    next(error);
  }
};
