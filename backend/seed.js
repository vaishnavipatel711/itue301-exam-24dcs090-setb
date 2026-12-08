require('dotenv').config();
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const seed = async () => {
  await connectDB();

  // Seed doctors only if the collection is empty
  if ((await Doctor.countDocuments()) === 0) {
    await Doctor.insertMany([
      { name: 'Dr. Anita Sharma', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
      { name: 'Dr. Rahul Mehta', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
      { name: 'Dr. Priya Desai', specialization: 'Pediatrics', consultationFee: 600, isAvailable: false }, // unavailable
    ]);
    console.log('Doctors seeded');
  } else {
    console.log('Doctors already exist, skipped');
  }

  // Create a doctor LOGIN account (register always makes patients, so we set role here)
  if (!(await User.findOne({ email: 'doctor@medislot.com' }))) {
    const hash = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Login',
      email: 'doctor@medislot.com',
      password: hash,
      phone: '9999999999',
      role: 'doctor',
    });
    console.log('Doctor user created: doctor@medislot.com / Doctor@123');
  }

  process.exit(0);
};

seed();
