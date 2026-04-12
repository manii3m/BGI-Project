const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Department = require('./models/Department');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));

// Ensure uploads folder exists
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'));
}

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bgi_complaint_db';

// Admin Seeder
const seedAdmin = async () => {
  const existingAdmin = await User.findOne({ username: 'admin' });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({ username: 'admin', password: hashedPassword, role: 'admin' });
    console.log('Seeded default admin (Username: admin, password: admin123)');
  }
};

const seedDepartments = async () => {
  const depts = [
    { name: 'Police', headOfficer: 'Chief John Doe', assistant: 'Officer Smith', contactEmail: 'police@bgi.gov', contactPhone: '911-000-0001' },
    { name: 'Municipality', headOfficer: 'Mayor Jane Doe', assistant: 'Clerk Adams', contactEmail: 'city@bgi.gov', contactPhone: '311-000-0002' },
    { name: 'Electricity', headOfficer: 'Engineer Ray', assistant: 'Tech Bob', contactEmail: 'power@bgi.gov', contactPhone: '511-000-0003' },
    { name: 'Water', headOfficer: 'Manager Bruce', assistant: 'Tech Alice', contactEmail: 'water@bgi.gov', contactPhone: '411-000-0004' },
    { name: 'Other', headOfficer: 'Admin Support', assistant: 'Desk Attendant', contactEmail: 'support@bgi.gov', contactPhone: '800-000-0000' }
  ];
  for (let d of depts) {
    const existing = await Department.findOne({ name: d.name });
    if (!existing) {
      await Department.create(d);
    }
  }
  console.log('Seeded default departments');
};

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB local');
    await seedAdmin();
    await seedDepartments();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error('MongoDB connection error:', err));
