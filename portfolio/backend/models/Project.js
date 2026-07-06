const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    summary: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    stack: { type: [String], default: [] },
    category: {
      type: String,
      enum: ['web', 'mobile', 'data', 'devops', 'other'],
      default: 'web',
    },
    role: { type: String, default: '' },
    year: { type: Number },
    featured: { type: Boolean, default: false },
    liveUrl: { type: String, default: '' },
    repoUrl: { type: String, default: '' },
    image: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
