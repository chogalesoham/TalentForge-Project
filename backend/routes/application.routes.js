const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const applicationController = require('../controllers/application.controller');
const authMiddleware = require('../middleware/auth.middleware');
const uploadResume = require('../middleware/uploadResume');

// Validation rules
const submitApplicationValidation = [
  body('jobId').notEmpty().withMessage('Job ID is required'),
  body('name').notEmpty().trim().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().trim().withMessage('Phone number is required'),
  body('experienceYears').isInt({ min: 0 }).withMessage('Experience years must be a non-negative number'),
  body('education').notEmpty().trim().withMessage('Education is required'),
];

// All routes require authentication
router.use(authMiddleware);

// Get recent applications (must be before /:id to avoid route conflict)
router.get('/recent', applicationController.getRecentApplications);

// Submit application (with resume upload)
router.post('/', uploadResume.single('resume'), submitApplicationValidation, applicationController.submitApplication);

// Get application by ID
router.get('/:id', applicationController.getApplicationById);

// Get all applications for a user
router.get('/user/:userId', applicationController.getUserApplications);

// Update application status (recruiters only)
router.patch('/:id/status', applicationController.updateApplicationStatus);

module.exports = router;
