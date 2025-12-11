const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  applicantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  applicant_info: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    experience_years: {
      type: Number,
      required: true,
      min: 0,
    },
    education: {
      type: String,
      required: true,
      trim: true,
    },
    skills_listed: [{
      type: String,
      trim: true,
    }],
  },
  resume: {
    file_path: {
      type: String,
      required: true,
    },
  },
  cover_letter: {
    text: {
      type: String,
      trim: true,
      default: '',
    },
  },
  github_profile: {
    url: {
      type: String,
      trim: true,
      default: '',
    },
  },
  job_description: {
    title: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    required_skills: [{
      type: String,
    }],
    preferred_skills: [{
      type: String,
    }],
    responsibilities: {
      type: String,
      default: '',
    },
    experience_required: {
      type: String,
      default: '',
    },
  },
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'shortlisted', 'rejected', 'accepted'],
    default: 'pending',
  },
  appliedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Index for faster queries
applicationSchema.index({ applicantId: 1, jobId: 1 });
applicationSchema.index({ jobId: 1, status: 1 });

// Method to format application date
applicationSchema.methods.getAppliedDate = function() {
  const now = new Date();
  const diffTime = Math.abs(now - this.appliedAt);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return this.appliedAt.toLocaleDateString();
};

module.exports = mongoose.model('Application', applicationSchema);
