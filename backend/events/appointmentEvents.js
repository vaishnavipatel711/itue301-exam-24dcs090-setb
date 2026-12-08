const EventEmitter = require('events');

// Custom class that extends EventEmitter
class AppointmentEvents extends EventEmitter {}

// Export ONE shared instance, so every file uses the same emitter
module.exports = new AppointmentEvents();