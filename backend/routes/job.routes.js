const express = require('express');
const { body } = require('express-validator');
const jobController = require('../controllers/job.controller');
const authMiddleware = require('../middleware/auth.middleware');
const upload = require('../middleware/upload');

const router = express.Router();

// Validation rules for creating a job
const createJobValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Job title must be between 3 and 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Job description is required')
    .isLength({ min: 50 })
    .withMessage('Description must be at least 50 characters'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required'),
  body('type')
    .notEmpty()
    .withMessage('Job type is required')
    .isIn(['Full-time', 'Part-time', 'Contract', 'Internship'])
    .withMessage('Invalid job type'),
  body('experience')
    .optional()
    .trim(),
  body('salary')
    .trim()
    .notEmpty()
    .withMessage('Salary range is required'),
  body('requiredSkills')
    .notEmpty()
    .withMessage('At least one skill is required'),
];

// Public routes
router.get('/', jobController.getAllJobs);
router.get('/recommended/:userId', jobController.getRecommendedJobs);
router.get('/:id', jobController.getJobById);

// Protected routes (require authentication)
// Logo upload is optional - multer will skip if no file
router.post('/', authMiddleware, createJobValidation, jobController.createJob);
router.get('/recruiter/:recruiterId', authMiddleware, jobController.getRecruiterJobs);

module.exports = router;
