const Application = require('../models/Application.model');
const Job = require('../models/Job.model');
const User = require('../models/User.model');
const { validationResult } = require('express-validator');

// @desc    Submit job application
// @route   POST /api/applications
// @access  Private (Applicants only)
exports.submitApplication = async (req, res) => {
  try {
    console.log('Submit application request received');
    console.log('Body:', req.body);
    console.log('File:', req.file);

    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const {
      jobId,
      name,
      email,
      phone,
      experienceYears,
      education,
      skills,
      coverLetter,
      githubProfile,
    } = req.body;

    const applicantId = req.userId;

    // Verify user is an applicant
    const user = await User.findById(applicantId);
    if (!user || user.role !== 'applicant') {
      return res.status(403).json({
        success: false,
        message: 'Only applicants can submit job applications',
      });
    }

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    // Check if job is still active
    if (job.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This job is no longer accepting applications',
      });
    }

    // Check if applicant already applied for this job
    const existingApplication = await Application.findOne({
      applicantId,
      jobId,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job',
        applicationId: existingApplication._id,
      });
    }

    // Check if resume was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Resume is required',
      });
    }

    const resumePath = `/uploads/resumes/${req.file.filename}`;

    // Parse skills if it's a string
    let skillsArray = skills;
    if (typeof skills === 'string') {
      skillsArray = skills.split(',').map(s => s.trim()).filter(s => s);
    }

    // Create application with new structure
    const application = await Application.create({
      applicantId,
      jobId,
      applicant_info: {
        name,
        email,
        phone,
        experience_years: parseInt(experienceYears),
        education,
        skills_listed: skillsArray || [],
      },
      resume: {
        file_path: resumePath,
      },
      cover_letter: {
        text: coverLetter || '',
      },
      github_profile: {
        url: githubProfile || '',
      },
      job_description: {
        title: job.title,
        company: job.company,
        required_skills: job.requiredSkills || [],
        preferred_skills: job.tags || [],
        responsibilities: job.description || '',
        experience_required: job.experience || '',
      },
      status: 'pending',
    });

    // Add application to job's applicants array
    await Job.findByIdAndUpdate(jobId, {
      $push: { applicants: applicantId },
    });

    console.log('Application submitted successfully:', application._id);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      applicationId: application._id,
      application: {
        id: application._id,
        jobId: application.jobId,
        status: application.status,
        appliedAt: application.appliedAt,
      },
    });
  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting application',
      error: error.message,
    });
  }
};

// @desc    Get application by ID
// @route   GET /api/applications/:id
// @access  Private
exports.getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    const application = await Application.findById(id)
      .populate('applicantId', 'name email phone skills')
      .populate('jobId', 'title company location salary type recruiterId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Check authorization
    const userId = req.userId;
    const user = await User.findById(userId);

    // Allow access if user is the applicant or recruiter of the job
    const isApplicant = application.applicantId._id.toString() === userId;
    const isRecruiter = user.role === 'recruiter' && 
                        application.jobId && 
                        application.jobId.recruiterId &&
                        application.jobId.recruiterId.toString() === userId;

    if (!isApplicant && !isRecruiter) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application',
      });
    }

    const formattedApplication = {
      id: application._id,
      applicant_info: application.applicant_info,
      resume: application.resume,
      cover_letter: application.cover_letter,
      github_profile: application.github_profile,
      job_description: application.job_description,
      status: application.status,
      appliedAt: application.appliedAt,
      appliedDate: application.getAppliedDate ? application.getAppliedDate() : new Date(application.appliedAt).toLocaleDateString(),
    };

    res.status(200).json({
      success: true,
      application: formattedApplication,
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching application',
      error: error.message,
    });
  }
};

// @desc    Get all applications for a job (Recruiter only)
// @route   GET /api/jobs/:jobId/applications
// @access  Private (Recruiters only)
exports.getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;
    const recruiterId = req.userId;

    // Verify job exists and belongs to recruiter
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    if (job.recruiterId.toString() !== recruiterId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these applications',
      });
    }

    // Get all applications for this job
    const applications = await Application.find({ jobId })
      .populate('applicantId', 'name email phone skills')
      .sort({ appliedAt: -1 });

    const formattedApplications = applications.map(app => ({
      id: app._id,
      applicant_info: app.applicant_info,
      resume: app.resume,
      cover_letter: app.cover_letter,
      github_profile: app.github_profile,
      status: app.status,
      appliedAt: app.appliedAt,
      appliedDate: app.getAppliedDate(),
    }));

    res.status(200).json({
      success: true,
      count: formattedApplications.length,
      applications: formattedApplications,
    });
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message,
    });
  }
};

// @desc    Get all applications by user (Applicant)
// @route   GET /api/applications/user/:userId
// @access  Private
exports.getUserApplications = async (req, res) => {
  try {
    const { userId } = req.params;
    const requesterId = req.userId;

    // Check authorization - user can only view their own applications
    if (userId !== requesterId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these applications',
      });
    }

    const applications = await Application.find({ applicantId: userId })
      .populate('jobId', 'title company location salary type status recruiterId')
      .sort({ appliedAt: -1 });

    const formattedApplications = applications.map(app => ({
      id: app._id,
      job: {
        id: app.jobId._id,
        title: app.job_description.title,
        company: app.job_description.company,
        location: app.jobId.location,
        salary: app.jobId.salary,
        type: app.jobId.type,
        status: app.jobId.status,
      },
      status: app.status,
      appliedAt: app.appliedAt,
      appliedDate: app.getAppliedDate(),
      resumePath: app.resume.file_path,
    }));

    res.status(200).json({
      success: true,
      count: formattedApplications.length,
      applications: formattedApplications,
    });
  } catch (error) {
    console.error('Get user applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message,
    });
  }
};

// @desc    Update application status (Recruiter only)
// @route   PATCH /api/applications/:id/status
// @access  Private (Recruiters only)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const recruiterId = req.userId;

    const application = await Application.findById(id).populate('jobId');
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Verify recruiter owns the job
    if (application.jobId.recruiterId.toString() !== recruiterId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this application',
      });
    }

    // Validate status
    const validStatuses = ['pending', 'reviewing', 'shortlisted', 'rejected', 'accepted'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    application.status = status;
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application status updated',
      application: {
        id: application._id,
        status: application.status,
      },
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating application status',
      error: error.message,
    });
  }
};

// @desc    Get recent applications (for recruiter dashboard)
// @route   GET /api/applications/recent?limit=10
// @access  Private (Recruiters only)
exports.getRecentApplications = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const recruiterId = req.userId;

    // Verify user is a recruiter
    const user = await User.findById(recruiterId);
    if (!user || user.role !== 'recruiter') {
      return res.status(403).json({
        success: false,
        message: 'Only recruiters can access this endpoint',
      });
    }

    // Get recruiter's jobs
    const recruiterJobs = await Job.find({ recruiterId }).select('_id');
    const jobIds = recruiterJobs.map(job => job._id);

    // Get recent applications for these jobs
    const applications = await Application.find({
      jobId: { $in: jobIds },
    })
      .sort({ appliedAt: -1 })
      .limit(limit)
      .select('applicant_info job_description status appliedAt');

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error('Get recent applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent applications',
      error: error.message,
    });
  }
};
