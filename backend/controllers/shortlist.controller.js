const axios = require('axios');
const Application = require('../models/Application.model');
const Job = require('../models/Job.model');
const Shortlist = require('../models/Shortlist.model');

const AI_ML_SERVICE_URL = process.env.AI_ML_SERVICE_URL || 'http://localhost:8000';

// @desc    Run AI shortlisting for a job
// @route   POST /api/shortlist/run/:jobId
// @access  Private (Recruiters only)
exports.runAIShortlisting = async (req, res) => {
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
        message: 'Not authorized',
      });
    }

    // Get all applications for this job
    const applications = await Application.find({ jobId })
      .populate('applicantId', 'name email phone skills')
      .sort({ appliedAt: -1 });

    if (applications.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No applications found for this job',
      });
    }

    // Format job description for AI
    const jobDescription = {
      title: job.title,
      company: job.company,
      required_skills: job.requiredSkills || [],
      preferred_skills: job.preferredSkills || [],
      responsibilities: job.description,
      experience_required: job.experience || 'Not specified',
      location: job.location,
      remote_friendly: job.type === 'remote' || job.type === 'hybrid',
      work_mode: job.type || 'on-site',
    };

    // Format applicants for AI
    const applicants = applications.map(app => ({
      applicant_info: {
        name: app.applicant_info?.name || 'Unknown',
        email: app.applicant_info?.email || 'no-email@unknown.com',
        phone: app.applicant_info?.phone || 'Not provided',
        experience_years: (app.applicant_info?.experience_years || 0).toString(),
        education: app.applicant_info?.education || 'Not specified',
        skills_listed: app.applicant_info?.skills_listed || [],
        location: app.applicant_info?.location || 'Not specified',
      },
      resume: {
        file_path: app.resume?.file_path || '',
      },
      cover_letter: {
        text: app.cover_letter?.text || 'No cover letter provided',
      },
      github_profile: {
        url: app.github_profile?.url || '',
      },
      _applicationId: app._id.toString(), // Store for later mapping
    }));

    // Call AI ML service
    console.log('Calling AI ML service for job:', jobId);
    console.log('AI ML Service URL:', AI_ML_SERVICE_URL);
    console.log('Applicants count:', applicants.length);

    let aiResponse;
    try {
      aiResponse = await axios.post(`${AI_ML_SERVICE_URL}/evaluate/full`, {
        job_description: jobDescription,
        applicants: applicants,
      }, {
        timeout: 300000, // 5 minutes timeout
      });
    } catch (aiError) {
      console.error('AI Service Error:', aiError.message);
      if (aiError.code === 'ECONNREFUSED') {
        return res.status(503).json({
          success: false,
          message: 'AI service is not available. Please ensure Docker container "talentforge-ai-ml" is running on port 8000.',
        });
      }
      if (aiError.response) {
        return res.status(500).json({
          success: false,
          message: `AI service error: ${aiError.response.data?.detail || aiError.message}`,
        });
      }
      return res.status(500).json({
        success: false,
        message: 'Failed to connect to AI service',
      });
    }

    if (!aiResponse.data || !aiResponse.data.results) {
      return res.status(500).json({
        success: false,
        message: 'Invalid response from AI service',
      });
    }

    // Clear existing shortlist for this job
    await Shortlist.deleteMany({ jobId, recruiterId });

    // Process AI results and save to database
    const shortlistedCandidates = [];
    const results = aiResponse.data.results;

    console.log('Processing AI results, count:', results.length);

    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      const applicant = applicants[i];
      
      // Extract scores from final decision (AI returns different field names)
      const finalDecision = result.final_decision || {};
      
      // Map AI response fields to our expected format
      // AI returns: final_score (0-10), hiring_recommendation (strong_yes/yes/maybe/no/strong_no)
      // We need: aiScore (0-100), recommendation (STRONG_HIRE/HIRE/MAYBE/NO_HIRE)
      let rawScore = finalDecision.final_score || 0;
      
      // If final_score is missing, calculate from agent scores
      if (rawScore === 0 && result.agent_evaluations && result.agent_evaluations.length > 0) {
        const agentScores = result.agent_evaluations
          .filter(agent => agent.score !== undefined && agent.score > 0)
          .map(agent => agent.score);
        
        if (agentScores.length > 0) {
          rawScore = agentScores.reduce((sum, score) => sum + score, 0) / agentScores.length;
        } else {
          // All agent scores are 0 (likely rate limit) - use experience-based fallback
          const yearsExp = applicant.applicant_info?.experience_years || 0;
          const skillsCount = applicant.applicant_info?.skills_listed?.length || 0;
          // Basic heuristic: experience (max 5 points) + skills (0.5 per skill, max 3 points)
          rawScore = Math.min(5, yearsExp * 0.5) + Math.min(3, skillsCount * 0.5);
          console.log(`  Using experience-based fallback: ${yearsExp} years, ${skillsCount} skills => score ${rawScore}`);
        }
      }
      
      // If still 0, assign minimum score to avoid total rejection
      if (rawScore === 0) {
        rawScore = 5.0; // Neutral score when no data available
        console.log('  Assigning neutral fallback score: 5.0');
      }
      
      // Convert to 0-100 scale (AI uses 0-10)
      const aiScore = rawScore <= 10 ? rawScore * 10 : rawScore;
      
      // Map hiring_recommendation to our format
      const hiringRec = (finalDecision.hiring_recommendation || 'maybe').toLowerCase();
      let recommendation = 'MAYBE';
      
      if (hiringRec === 'strong_yes' || finalDecision.final_verdict === 'shortlisted') {
        recommendation = 'STRONG_HIRE';
      } else if (hiringRec === 'yes') {
        recommendation = 'HIRE';
      } else if (hiringRec === 'no' || hiringRec === 'strong_no') {
        recommendation = 'NO_HIRE';
      }

      console.log(`Applicant ${i + 1}: Score=${aiScore}, Recommendation=${recommendation}, Verdict=${finalDecision.final_verdict}`);

      // Shortlist candidates with:
      // 1. Score >= 40% (lenient threshold for rate-limited scenarios)
      // 2. OR verdict is 'shortlisted' or 'maybe'
      // 3. OR recommendation is HIRE/STRONG_HIRE/MAYBE
      // 4. OR has error concerns (rate limit) but decent experience
      const hasRateLimitError = finalDecision.key_concerns?.some(c => 
        c.includes('Rate limit') || c.includes('API error') || c.includes('temporarily unavailable')
      );
      
      const shouldShortlist = 
        aiScore >= 40 || 
        finalDecision.final_verdict === 'shortlisted' ||
        finalDecision.final_verdict === 'maybe' ||
        recommendation === 'STRONG_HIRE' || 
        recommendation === 'HIRE' ||
        recommendation === 'MAYBE' ||
        (hasRateLimitError && aiScore >= 35); // Lower bar for rate-limited candidates

      if (shouldShortlist) {
        const shortlistEntry = new Shortlist({
          jobId,
          recruiterId,
          applicationId: applicant._applicationId,
          aiScore: Math.round(aiScore * 10) / 10, // Round to 1 decimal
          ranking: i + 1, // Will be re-ranked later
          agentEvaluations: result.agent_evaluations || [],
          finalDecision: {
            ...finalDecision,
            overall_score: aiScore, // Add our calculated score
            recommendation: recommendation, // Add our mapped recommendation
          },
          recommendation: recommendation,
          strengths: finalDecision.key_strengths || finalDecision.strengths || [],
          concerns: finalDecision.key_concerns || finalDecision.concerns || [],
          status: 'shortlisted',
        });

        await shortlistEntry.save();
        shortlistedCandidates.push(shortlistEntry);
        console.log(`✓ Shortlisted: ${result.applicant} with score ${aiScore}`);
      } else {
        console.log(`✗ Not shortlisted: ${result.applicant} - score too low`);
      }
    }

    // Re-rank shortlisted candidates by AI score
    shortlistedCandidates.sort((a, b) => b.aiScore - a.aiScore);
    for (let i = 0; i < shortlistedCandidates.length; i++) {
      shortlistedCandidates[i].ranking = i + 1;
      await shortlistedCandidates[i].save();
    }

    console.log(`\n=== AI Shortlisting Complete ===`);
    console.log(`Total Applicants: ${applications.length}`);
    console.log(`Shortlisted: ${shortlistedCandidates.length}`);
    console.log(`Success Rate: ${Math.round((shortlistedCandidates.length / applications.length) * 100)}%`);

    res.status(200).json({
      success: true,
      message: 'AI shortlisting completed successfully',
      totalApplicants: applications.length,
      shortlistedCount: shortlistedCandidates.length,
      shortlisted: shortlistedCandidates,
    });

  } catch (error) {
    console.error('AI Shortlisting error:', error);
    console.error('Error stack:', error.stack);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        message: 'AI service is not available. Please ensure the AI/ML service is running.',
        error: 'Connection refused to AI service'
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Error running AI shortlisting',
      error: error.toString(),
    });
  }
};

// @desc    Get shortlisted candidates for a job
// @route   GET /api/shortlist/job/:jobId
// @access  Private (Recruiters only)
exports.getShortlistedCandidates = async (req, res) => {
  try {
    const { jobId } = req.params;
    const recruiterId = req.userId;

    // Verify job belongs to recruiter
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
        message: 'Not authorized',
      });
    }

    // Get shortlisted candidates
    const shortlisted = await Shortlist.find({ jobId, recruiterId })
      .populate({
        path: 'applicationId',
        select: 'applicant_info resume cover_letter github_profile status appliedAt',
      })
      .sort({ ranking: 1 });

    const formattedShortlist = shortlisted.map(entry => ({
      id: entry._id,
      applicationId: entry.applicationId._id,
      applicantInfo: entry.applicationId.applicant_info,
      aiScore: entry.aiScore,
      ranking: entry.ranking,
      recommendation: entry.recommendation,
      strengths: entry.strengths,
      concerns: entry.concerns,
      status: entry.status,
      shortlistedAt: entry.createdAt,
    }));

    res.status(200).json({
      success: true,
      count: formattedShortlist.length,
      shortlisted: formattedShortlist,
    });

  } catch (error) {
    console.error('Get shortlisted candidates error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching shortlisted candidates',
      error: error.message,
    });
  }
};

// @desc    Update shortlist status
// @route   PATCH /api/shortlist/:shortlistId/status
// @access  Private (Recruiters only)
exports.updateShortlistStatus = async (req, res) => {
  try {
    const { shortlistId } = req.params;
    const { status } = req.body;
    const recruiterId = req.userId;

    const shortlistEntry = await Shortlist.findById(shortlistId);
    if (!shortlistEntry) {
      return res.status(404).json({
        success: false,
        message: 'Shortlist entry not found',
      });
    }

    if (shortlistEntry.recruiterId.toString() !== recruiterId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    shortlistEntry.status = status;
    await shortlistEntry.save();

    res.status(200).json({
      success: true,
      message: 'Status updated successfully',
      shortlistEntry,
    });

  } catch (error) {
    console.error('Update shortlist status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating status',
      error: error.message,
    });
  }
};
