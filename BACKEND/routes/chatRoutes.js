const express = require('express');
const router = express.Router();

// Mock Rules for the Chatbot
const deptKeywords = {
  'Police': ['theft', 'robbery', 'fight', 'harassment', 'noise', 'crime', 'police', 'assault', 'stolen'],
  'Municipality': ['garbage', 'water', 'road', 'pothole', 'drainage', 'street', 'cleaning', 'municipality', 'trash'],
  'Electricity': ['power', 'outage', 'electricity', 'wire', 'pole', 'transformer', 'shock', 'spark']
};

const priorityKeywords = {
  'High': ['emergency', 'fire', 'blood', 'die', 'dying', 'accident', 'immediate', 'urgent', 'shock', 'assault'],
  'Low': ['suggestion', 'feedback', 'minor', 'query', 'slow', 'eventually']
};

const greetings = ['hi', 'hello', 'hey', 'start'];

// Also need Complaint model to save directly
const Complaint = require('../models/Complaint');
const crypto = require('crypto');

router.post('/ask', async (req, res) => {
  try {
    const { message, step, gatheredData } = req.body;
    let replyText = "I'm sorry, I didn't understand that.";
    let nextStep = step;
    let updatedData = { ...gatheredData };

    const lowerMessage = message.toLowerCase().trim();

    if (greetings.includes(lowerMessage) || step === 'GREETING') {
      replyText = "Hello! I am the Smart Grievance Assistant. Would you like me to help you lodge a complaint automatically? (Reply YES or NO)";
      nextStep = 'ASK_INTENT';
    } else if (step === 'ASK_INTENT') {
      if (lowerMessage === 'yes' || lowerMessage === 'y') {
        replyText = "Great. Please describe your issue in detail. I will automatically analyze its urgency and correct department.";
        nextStep = 'GET_DESCRIPTION';
      } else {
        replyText = "Okay! If you need anything else, just say Hi.";
        nextStep = 'GREETING';
      }
    } else if (step === 'GET_DESCRIPTION') {
      updatedData.description = message;
      
      // Recommend Department
      let recommendedDept = 'Other';
      for (const [dept, keywords] of Object.entries(deptKeywords)) {
         if (keywords.some(kw => lowerMessage.includes(kw))) {
            recommendedDept = dept;
            break;
         }
      }
      updatedData.department = recommendedDept;

      // Predict Priority
      let detectedPriority = 'Medium';
      for (const [pri, keywords] of Object.entries(priorityKeywords)) {
         if (keywords.some(kw => lowerMessage.includes(kw))) {
            detectedPriority = pri;
            break;
         }
      }
      updatedData.priority = detectedPriority;
      
      replyText = `Understood. I have classified this as a **${detectedPriority} Priority** issue for the **${recommendedDept}** department. What is your Name?`;
      nextStep = 'GET_NAME';
    } else if (step === 'GET_NAME') {
      updatedData.name = message;
      replyText = `Thank you, ${message}. Now, please provide your Phone Number.`;
      nextStep = 'GET_PHONE';
    } else if (step === 'GET_PHONE') {
      updatedData.phone = message;
      replyText = `Got it. Lastly, what is your Location or Pincode?`;
      nextStep = 'GET_LOCATION';
    } else if (step === 'GET_LOCATION') {
      updatedData.location = message;
      
      // Auto Submit Logic
      const complaintId = 'BGI-' + crypto.randomBytes(4).toString('hex').toUpperCase();
      
      const newComplaint = new Complaint({
        complaintId,
        name: updatedData.name,
        phone: updatedData.phone,
        email: 'chatbot@auto.fill',
        location: updatedData.location,
        department: updatedData.department,
        description: updatedData.description,
        priority: updatedData.priority || 'Medium',
        status: 'Pending',
        timeline: [{ status: 'Pending', remark: 'Complaint lodged automatically via AI Assistant.' }]
      });

      await newComplaint.save();

      replyText = `All set! I have successfully generated and submitted your complaint. Your Official Complaint ID is **${complaintId}**. You can track this ID anytime.`;
      nextStep = 'READY_TO_SUBMIT';
    } else {
      replyText = "I'm here to help. Type 'Hi' to start lodging a complaint.";
      nextStep = 'GREETING';
    }

    res.json({ reply: replyText, step: nextStep, gatheredData: updatedData });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Chatbot service error.' });
  }
});

module.exports = router;
