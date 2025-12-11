const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/application.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Get all applications for a specific job (recruiter only)
router.get('/:jobId/applications', authMiddleware, applicationController.getJobApplications);

module.exports = router;
