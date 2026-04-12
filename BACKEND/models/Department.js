const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  headOfficer: { type: String, required: true },
  assistant: { type: String, required: true },
  contactEmail: { type: String, required: true },
  contactPhone: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
