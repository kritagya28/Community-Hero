const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  totalXP: { type: Number, default: 1000 },
  verifications: { type: Number, default: 0 },
  totalReports: { type: Number, default: 0 },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['citizen', 'admin'], default: 'citizen' },
  created_at: { type: Date, default: Date.now }
});

// Pre-save hook to hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model('User', UserSchema);
