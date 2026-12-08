const appointmentEvents = require('../events/appointmentEvents');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Runs in the background whenever an appointment is booked
appointmentEvents.on('appointment-booked', async (data) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${data.appointmentNo} (${data.doctorName}, ${data.timeSlot})`);
    await wait(2000); // simulates sending an SMS (takes 2 seconds)
    console.log(`[REMINDER] done ${new Date().toISOString()} - ${data.appointmentNo}`);
  } catch (err) {
    // caught here, so a failing reminder can never crash the server
    console.error('[REMINDER] failed:', err.message);
  }
});