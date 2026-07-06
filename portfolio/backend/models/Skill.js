const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['frontend', 'backend', 'database', 'devops', 'tools', 'other'],
      default: 'other',
    },
    level: { type: Number, min: 1, max: 5, default: 3 }, // 1 = familiar, 5 = expert
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Skill', skillSchema);
