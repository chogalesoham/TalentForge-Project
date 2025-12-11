const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recruiter ID is required'],
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [3, 'Job title must be at least 3 characters'],
      maxlength: [200, 'Job title cannot exceed 200 characters'],
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      minlength: [50, 'Description must be at least 50 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      required: [true, 'Job type is required'],
    },
    experience: {
      type: String,
      required: false,
      trim: true,
      default: '',
    },
    salary: {
      type: String,
      required: [true, 'Salary range is required'],
      trim: true,
    },
    requiredSkills: {
      type: [String],
      required: [true, 'At least one skill is required'],
      validate: {
        validator: function(skills) {
          return skills && skills.length > 0;
        },
        message: 'At least one skill is required',
      },
    },
    tags: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
    },
    applicants: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    status: {
      type: String,
      enum: ['active', 'closed', 'draft'],
      default: 'active',
    },
    companyDescription: {
      type: String,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
JobSchema.index({ recruiterId: 1, createdAt: -1 });
JobSchema.index({ requiredSkills: 1 });
JobSchema.index({ status: 1 });

// Virtual for calculating days since posted
JobSchema.virtual('daysPosted').get(function() {
  const now = new Date();
  const posted = this.createdAt;
  const diffTime = Math.abs(now - posted);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Method to format posted date
JobSchema.methods.getPostedDate = function() {
  const days = this.daysPosted;
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
  return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? 's' : ''} ago`;
};

JobSchema.set('toJSON', { virtuals: true });
JobSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Job', JobSchema);
