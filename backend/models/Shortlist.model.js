const mongoose = require('mongoose');

const ShortlistSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    aiScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    ranking: {
      type: Number,
      required: true,
    },
    agentEvaluations: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    finalDecision: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    recommendation: {
      type: String,
      enum: ['STRONG_HIRE', 'HIRE', 'MAYBE', 'NO_HIRE'],
      default: 'MAYBE',
    },
    strengths: [{
      type: String,
    }],
    concerns: [{
      type: String,
    }],
    status: {
      type: String,
      enum: ['shortlisted', 'interviewed', 'offered', 'rejected', 'hired'],
      default: 'shortlisted',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ShortlistSchema.index({ jobId: 1, recruiterId: 1 });
ShortlistSchema.index({ applicationId: 1 });
ShortlistSchema.index({ ranking: 1 });

module.exports = mongoose.model('Shortlist', ShortlistSchema);
