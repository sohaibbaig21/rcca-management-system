const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['employee', 'admin'], default: 'employee' },
  factory: { type: String, enum: ['DPL 1', 'DPL 2', 'URIL'], default: 'DPL 1' }
});

module.exports = mongoose.model('User', UserSchema); 