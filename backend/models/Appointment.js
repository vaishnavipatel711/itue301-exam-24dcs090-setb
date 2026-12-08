const mongoose = require('mongoose');

// The 8 allowed time slots (also reused later in validateAppointment)
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: true, unique: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: [true, 'Date is required'] },
    timeSlot: { type: String, enum: TIME_SLOTS, required: [true, 'Time slot is required'] },
    visitType: { type: String, enum: ['in-person', 'video'], default: 'in-person' },
    fee: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true }
);

// Index 1: speeds up the "is this slot already taken?" check
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
// Index 2: speeds up "my appointments, newest first"
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
module.exports.TIME_SLOTS = TIME_SLOTS;
