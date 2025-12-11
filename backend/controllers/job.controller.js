const Job = require('../models/Job.model');
const { validationResult } = require('express-validator');

// Helper function to calculate skill match percentage
const calculateMatchScore = (applicantSkills, jobSkills) => {
  if (!applicantSkills || applicantSkills.length === 0) return 0;
  if (!jobSkills || jobSkills.length === 0) return 0;

  const normalizedApplicantSkills = applicantSkills.map(s => s.toLowerCase().trim());
  const normalizedJobSkills = jobSkills.map(s => s.toLowerCase().trim());

  const matchedSkills = normalizedApplicantSkills.filter(skill =>
    normalizedJobSkills.some(jobSkill => 
      jobSkill.includes(skill) || skill.includes(jobSkill)
    )
  );

  const matchPercentage = (matchedSkills.length / normalizedJobSkills.length) * 100;
  return Math.round(matchPercentage);
};

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
exports.getAllJobs = async (req, res) => {
  try {
    const { 
      search, 
      location, 
      type, 
      experience, 
      skills,
      page = 1, 
      limit = 20 
    } = req.query;

    // Build query
    const query = { status: 'active' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (type) {
      query.type = type;
    }

    if (experience) {
      query.experience = { $regex: experience, $options: 'i' };
    }

    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim());
      query.requiredSkills = { $in: skillsArray };
    }

    // Execute query with pagination
    const jobs = await Job.find(query)
      .populate('recruiterId', 'name companyName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Job.countDocuments(query);

    // Format response
    const formattedJobs = jobs.map(job => ({
      id: job._id,
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      type: job.type,
      experience: job.experience,
      skills: job.requiredSkills,
      description: job.description,
      postedDate: job.getPostedDate(),
      applicants: job.applicants,
      deadline: job.deadline,
      logo: job.logo,
      companyDescription: job.companyDescription,
      recruiterName: job.recruiterId?.name,
      recruiterCompany: job.recruiterId?.companyName,
    }));

    res.status(200).json({
      success: true,
      count: formattedJobs.length,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      jobs: formattedJobs,
    });
  } catch (error) {
    console.error('Get all jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error.message,
    });
  }
};

// @desc    Get recommended jobs based on user skills
// @route   GET /api/jobs/recommended/:userId
// @access  Private
exports.getRecommendedJobs = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 10 } = req.query;

    // Get user with skills
    const User = require('../models/User.model');
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.role !== 'applicant') {
      return res.status(400).json({
        success: false,
        message: 'Only applicants can get recommended jobs',
      });
    }

    // Get all active jobs
    const jobs = await Job.find({ status: 'Active' })
      .populate('recruiterId', 'name companyName')
      .sort({ createdAt: -1 })
      .limit(50); // Get more jobs for better matching

    // Calculate match score for each job
    const jobsWithScores = jobs.map(job => {
      const matchScore = calculateMatchScore(user.skills, job.requiredSkills);
      return {
        id: job._id,
        title: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        type: job.type,
        experience: job.experience,
        skills: job.requiredSkills,
        description: job.description,
        postedDate: job.getPostedDate(),
        applicants: job.applicants,
        deadline: job.deadline,
        logo: job.logo,
        companyDescription: job.companyDescription,
        recruiterName: job.recruiterId?.name,
        recruiterCompany: job.recruiterId?.companyName,
        matchScore,
      };
    });

    // Filter jobs with match score > 0 and sort by score
    const recommendedJobs = jobsWithScores
      .filter(job => job.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);

    res.status(200).json({
      success: true,
      count: recommendedJobs.length,
      jobs: recommendedJobs,
      userSkills: user.skills,
    });
  } catch (error) {
    console.error('Get recommended jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recommended jobs',
      error: error.message,
    });
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
exports.getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id).populate('recruiterId', 'name companyName email phone');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    const formattedJob = {
      id: job._id,
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      type: job.type,
      experience: job.experience,
      skills: job.requiredSkills,
      description: job.description,
      postedDate: job.getPostedDate(),
      applicants: job.applicants,
      deadline: job.deadline,
      logo: job.logo,
      companyDescription: job.companyDescription,
      status: job.status,
      recruiterName: job.recruiterId?.name,
      recruiterCompany: job.recruiterId?.companyName,
      recruiterEmail: job.recruiterId?.email,
      createdAt: job.createdAt,
    };

    res.status(200).json({
      success: true,
      job: formattedJob,
    });
  } catch (error) {
    console.error('Get job by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching job',
      error: error.message,
    });
  }
};

// @desc    Create new job
// @route   POST /api/jobs
// @access  Private (Recruiters only)
exports.createJob = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    console.log('Create job request received');
    console.log('Body:', req.body);
    console.log('File:', req.file);

    const {
      title,
      company,
      description,
      location,
      type,
      experience,
      salary,
      requiredSkills,
      tags,
      deadline,
      companyDescription,
      logo,
    } = req.body;

    // Get recruiter ID from authenticated user
    const recruiterId = req.userId;

    // Verify user is a recruiter
    const User = require('../models/User.model');
    const user = await User.findById(recruiterId);

    if (!user || user.role !== 'recruiter') {
      return res.status(403).json({
        success: false,
        message: 'Only recruiters can post jobs',
      });
    }

    // Handle logo - for now just save the URI string
    // File upload will be implemented later with proper React Native support
    const logoUrl = logo || '';

    // Create job
    const job = await Job.create({
      recruiterId,
      title,
      company: company || user.companyName,
      description,
      location,
      type,
      experience: experience || '',
      salary,
      requiredSkills: Array.isArray(requiredSkills) 
        ? requiredSkills 
        : (typeof requiredSkills === 'string' ? requiredSkills.split(',').map(s => s.trim()) : []),
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(s => s.trim())) : [],
      deadline,
      companyDescription: companyDescription || '',
      logo: logoUrl,
      status: 'active',
    });

    console.log('Job created successfully:', job._id);

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      job: {
        id: job._id,
        title: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        type: job.type,
        experience: job.experience,
        skills: job.requiredSkills,
        postedDate: job.getPostedDate(),
      },
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating job',
      error: error.message,
    });
  }
};

// @desc    Get jobs posted by recruiter
// @route   GET /api/jobs/recruiter/:recruiterId
// @access  Private
exports.getRecruiterJobs = async (req, res) => {
  try {
    const { recruiterId } = req.params;

    const jobs = await Job.find({ recruiterId })
      .sort({ createdAt: -1 });

    const formattedJobs = jobs.map(job => ({
      id: job._id,
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      type: job.type,
      experience: job.experience,
      skills: job.requiredSkills,
      postedDate: job.getPostedDate(),
      applicants: job.applicants,
      status: job.status,
    }));

    res.status(200).json({
      success: true,
      count: formattedJobs.length,
      jobs: formattedJobs,
    });
  } catch (error) {
    console.error('Get recruiter jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recruiter jobs',
      error: error.message,
    });
  }
};
