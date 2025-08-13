const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // Employee/User ID
  message: { type: String, required: true },
  type: { type: String, enum: ['success', 'error', 'info'], default: 'info' },
  rccaId: { type: String }, // Optional: RCCA ID related to the notification
  reason: { type: String }, // Optional: Reason for rejection, etc.
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', NotificationSchema); 