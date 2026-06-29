const mongoose = require('mongoose');

const TimelineItemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  desc: { type: String, required: true },
  type: { type: String, required: true },
  active: { type: Boolean, default: false }
});

const IssueSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  priority: { type: String, default: 'Medium' },
  status: { type: String, default: 'Unresolved' },
  description: { type: String, default: '' },
  address: { type: String, default: '' },
  latitude: { type: Number, default: 47.615 },
  longitude: { type: Number, default: -122.341 },
  imageUrl: { type: String, default: '' },
  verifications: { type: Number, default: 0 },
  reportedAt: { type: Date, default: Date.now },
  reportedBy: { type: String, default: '' },
  tags: [{ type: String }],
  timeline: [TimelineItemSchema]
});

module.exports = mongoose.model('Issue', IssueSchema);
