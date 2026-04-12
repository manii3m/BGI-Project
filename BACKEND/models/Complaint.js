const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema({
  status: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
  remark: { type: String, default: '' },
}, { _id: false });

const complaintSchema = new mongoose.Schema({
  complaintId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: false },
  location: { type: String, required: true },
  department: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  attachmentUrl: { type: String, default: null }, // Stores local file path
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
  timeline: [timelineSchema]
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
