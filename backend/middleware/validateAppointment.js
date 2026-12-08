const mongoose = require('mongoose');
const { TIME_SLOTS } = require('../models/Appointment');

const VISIT_TYPES = ['in-person', 'video'];

// Checks the POST body BEFORE any database call
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'A valid doctorId is required' });
  }

  const parsed = new Date(date);
  if (!date || isNaN(parsed.getTime())) {
    return res.status(400).json({ success: false, message: 'A valid date is required' });
  }

  // Normalise to midnight UTC so two bookings on the same day compare equal
  const bookingDate = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (bookingDate < today) {
    return res.status(400).json({ success: false, message: 'Date cannot be in the past' });
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: `timeSlot must be one of: ${TIME_SLOTS.join(', ')}` });
  }

  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be in-person or video' });
  }

  req.bookingDate = bookingDate; // the controller uses this cleaned date
  next();
};

module.exports = validateAppointment;