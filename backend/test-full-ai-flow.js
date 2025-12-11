const axios = require('axios');
const mongoose = require('mongoose');
const Application = require('./models/Application.model');
const Job = require('./models/Job.model');
require('dotenv').config();

async function testFullAIFlow() {
  try {
    console.log('Testing full AI shortlisting flow...\n');
    
    // Connect to DB
    await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Get job
    const job = await Job.findOne().sort({ createdAt: -1 });
    if (!job) {
      console.error('❌ No job found');
      process.exit(1);
    }
    console.log(`✅ Found job: ${job.title}\n`);

    // Get applications
    const applications = await Application.find({ jobId: job._id }).limit(3); // Test with 3 to save tokens
    console.log(`✅ Found ${applications.length} applications\n`);

    if (applications.length === 0) {
      console.error('❌ No applications found');
      process.exit(1);
    }

    // Format data for AI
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
    }));

    console.log('Calling AI service...');
    console.log('URL:', 'http://localhost:8000/evaluate/full');
    console.log('Applicants:', applicants.length);
    console.log('');

    const startTime = Date.now();
    const response = await axios.post('http://localhost:8000/evaluate/full', {
      job_description: jobDescription,
      applicants: applicants,
    }, {
      timeout: 300000
    });

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ AI Service responded in ${duration}s\n`);

    if (!response.data || !response.data.results) {
      console.error('❌ Invalid response structure');
      console.log('Response:', response.data);
      process.exit(1);
    }

    console.log('='.repeat(60));
    console.log('AI EVALUATION RESULTS');
    console.log('='.repeat(60));

    let shortlistCount = 0;
    response.data.results.forEach((result, i) => {
      const finalDecision = result.final_decision || {};
      const rawScore = finalDecision.final_score || 0;
      const aiScore = rawScore <= 10 ? rawScore * 10 : rawScore;
      const verdict = finalDecision.final_verdict || 'unknown';
      const recommendation = finalDecision.hiring_recommendation || 'unknown';

      console.log(`\n${i + 1}. ${result.applicant}`);
      console.log(`   Score: ${aiScore}% (raw: ${rawScore})`);
      console.log(`   Verdict: ${verdict}`);
      console.log(`   Recommendation: ${recommendation}`);
      
      // Check if would be shortlisted
      const shouldShortlist = 
        aiScore >= 40 || 
        verdict === 'shortlisted' ||
        verdict === 'maybe' ||
        recommendation === 'strong_yes' ||
        recommendation === 'yes' ||
        recommendation === 'maybe';
      
      if (shouldShortlist) {
        console.log(`   ✅ WILL BE SHORTLISTED`);
        shortlistCount++;
      } else {
        console.log(`   ❌ Will NOT be shortlisted`);
      }
    });

    console.log('\n' + '='.repeat(60));
    console.log(`SUMMARY: ${shortlistCount}/${response.data.results.length} candidates would be shortlisted`);
    console.log('='.repeat(60));

    if (shortlistCount === 0) {
      console.log('\n⚠️  WARNING: 0 candidates shortlisted!');
      console.log('This suggests an issue with the scoring logic or AI responses.');
    } else {
      console.log('\n✅ SUCCESS: AI shortlisting is working!');
    }

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    }
    if (error.code === 'ECONNREFUSED') {
      console.error('\nAI service is not running. Start it with:');
      console.error('  cd ai-ml && docker-compose up');
    }
  } finally {
    await mongoose.connection.close();
  }
}

testFullAIFlow();
