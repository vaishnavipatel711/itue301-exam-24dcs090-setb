const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');

const STATUS_ORDER = ['booked', 'checked-in', 'in-consultation', 'completed'];

// POST /api/v1/appointments  (patient)
const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, timeSlot } = req.body;
    const visitType = req.body.visitType || 'in-person';
    const date = req.bookingDate; // cleaned by validateAppointment

    // (a) doctor must exist and be available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });
    }

    // (b) clash check: same doctor, date and slot, not cancelled
    const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
    if (clash) {
      return res.status(409).json({ success: false, message: 'This slot is already booked for the doctor' });
    }

    // (c) fee is calculated on the server; any fee sent by the client is ignored
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;

    // (d) unique appointment number
    const appointmentNo = 'MS' + Date.now() + Math.floor(100 + Math.random() * 900);

    // (e) save and return 201
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee,
    });

    // Fire the background event. The listener is async, so we do NOT wait for it
    appointmentEvents.emit('appointment-booked', {
      appointmentNo,
      doctorName: doctor.name,
      date,
      timeSlot,
    });

    res.status(201).json({ success: true, message: 'Appointment booked', appointment });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/appointments/my  (patient)
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 }) // newest first
      .populate('doctorId', 'name specialization');

    res.json({ success: true, appointments });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/appointments/:id/cancel  (owner only)
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (String(appointment.patientId) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointment' });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization'); // so the card still shows the doctor name

    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/appointments/:id/status  (doctor)
// Body: { "status": "checked-in" }. If the body is empty, it moves to the next status.
const updateStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const current = STATUS_ORDER.indexOf(appointment.status);
    if (current === -1) {
      return res.status(400).json({ success: false, message: 'A cancelled appointment cannot change status' });
    }

    const target = req.body.status || STATUS_ORDER[current + 1];
    // Only the very next status is allowed: no going backward, no skipping
    if (!target || STATUS_ORDER.indexOf(target) !== current + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid move. Status can only go forward one step at a time (${STATUS_ORDER.join(' -> ')})`,
      });
    }

    appointment.status = target;
    await appointment.save();

    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
};

module.exports = { bookAppointment, getMyAppointments, cancelAppointment, updateStatus };