require('dotenv').config(); // must be first so process.env is filled

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

require('./listeners/reminderListener'); // register the event listener once at startup

const app = express();

// ---- Global middleware (order matters) ----
app.use(requestLogger);   // log every request
app.use(cors());          // allow the React app to call this API
app.use(express.json());  // parse JSON request bodies

// ---- Routes ----
app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'MediSlot API is running' });
});
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

// ---- Must be LAST ----
app.use(notFound);
app.use(errorHandler);

// Connect to the database first, then start listening
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});