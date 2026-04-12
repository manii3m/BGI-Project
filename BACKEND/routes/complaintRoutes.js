const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Complaint = require('../models/Complaint');
const router = express.Router();

// Multer storage setup for local file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Generate unique filename
  }
});
const upload = multer({ storage });

// Create Complaint (Publicly accessible)
router.post('/create', upload.single('attachment'), async (req, res) => {
  try {
    const complaintId = 'BGI-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    
    const newComplaint = new Complaint({
      complaintId,
      name: req.body.name,
      phone: req.body.phone,
      email: req.body.email,
      location: req.body.location,
      department: req.body.department,
      description: req.body.description,
      priority: req.body.priority || 'Medium',
      attachmentUrl: req.file ? `/uploads/${req.file.filename}` : null,
      status: 'Pending',
      timeline: [{ status: 'Pending', remark: 'Complaint lodged successfully.' }]
    });

    await newComplaint.save();
    res.status(201).json({ success: true, complaintId, message: 'Complaint registered successfully' });
  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(500).json({ success: false, message: 'Server error while creating complaint' });
  }
});

// Track Complaint by ID (Publicly accessible)
router.get('/track/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ complaintId: req.params.id });
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found.' });

    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Live Stats (Publicly accessible)
router.get('/public/stats', async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    const pending = await Complaint.countDocuments({ status: 'Pending' });
    const inProgress = await Complaint.countDocuments({ status: 'In Progress' });
    
    res.json({ success: true, stats: { total, resolved, pending, inProgress } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching stats' });
  }
});

// --- ADMIN PROTECTED ROUTES BELOW ---
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'fallback_secret');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// Admin: Get all complaints
router.get('/admin/all', authMiddleware, async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.json({ success: true, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: Update complaint status & add remark
router.put('/admin/update/:id', authMiddleware, async (req, res) => {
  try {
    const { status, remark } = req.body;
    const complaint = await Complaint.findOne({ complaintId: req.params.id });
    
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.status = status;
    complaint.timeline.push({ status, remark, updatedAt: new Date() });
    
    await complaint.save();
    res.json({ success: true, complaint });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
