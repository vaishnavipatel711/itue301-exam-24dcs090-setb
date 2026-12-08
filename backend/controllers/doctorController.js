const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');

const CACHE_KEY = 'doctors:all';

// GET /api/v1/doctors  (public, cached for 60 seconds)
const getDoctors = async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT'); // served from memory
      return res.json({ success: true, doctors: cached });
    }

    const doctors = await Doctor.find().lean(); // lean() = plain objects, safe to cache
    cache.set(CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS'); // served from MongoDB
    res.json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/doctors/:id  (doctor only) - toggles isAvailable
const toggleAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    cache.del(CACHE_KEY); // next GET will be a MISS and show the new availability

    res.json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDoctors, toggleAvailability };