const express = require('express');
const router = express.Router();
const shortlistController = require('../controllers/shortlist.controller');
const authMiddleware = require('../middleware/auth.middleware');

// All routes require authentication
router.use(authMiddleware);

// Run AI shortlisting for a job
router.post('/run/:jobId', shortlistController.runAIShortlisting);

// Get shortlisted candidates for a job
router.get('/job/:jobId', shortlistController.getShortlistedCandidates);

// Update shortlist status
router.patch('/:shortlistId/status', shortlistController.updateShortlistStatus);

module.exports = router;
