const express = require('express');
const Department = require('../models/Department');
const jwt = require('jsonwebtoken');
const router = express.Router();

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

// Public: Get all departments
router.get('/all', async (req, res) => {
  try {
    const departments = await Department.find();
    res.json({ success: true, departments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: Update department staff
router.put('/admin/update/:id', authMiddleware, async (req, res) => {
  try {
    const { headOfficer, assistant, contactEmail, contactPhone } = req.body;
    let dept = await Department.findById(req.params.id);
    if (!dept) return res.status(404).json({ success: false, message: 'Not found' });

    dept.headOfficer = headOfficer || dept.headOfficer;
    dept.assistant = assistant || dept.assistant;
    dept.contactEmail = contactEmail || dept.contactEmail;
    dept.contactPhone = contactPhone || dept.contactPhone;

    await dept.save();
    res.json({ success: true, department: dept });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
