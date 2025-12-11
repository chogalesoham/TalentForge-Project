// Quick test - verify that rate-limited candidates now get shortlisted
const axios = require('axios');

async function testRateLimitHandling() {
  console.log('Testing rate limit handling...\n');
  
  // This will likely hit rate limit since we've been testing
  const testData = {
    job_description: {
      title: "React Developer",
      company: "Test Co",
      required_skills: ["React"],
      preferred_skills: [],
      responsibilities: "Build apps",
      experience_required: "2+ years",
      location: "Remote",
      remote_friendly: true,
      work_mode: "remote"
    },
    applicants: [
      {
        applicant_info: {
          name: "Test Candidate",
          email: "test@test.com",
          phone: "555-0000",
          experience_years: "5",
          education: "BS CS",
          skills_listed: ["React", "JavaScript"],
          location: "USA"
        },
        resume: { file_path: "/fake/path" },
        cover_letter: { text: "I'm interested" },
        github_profile: { url: "" }
      }
    ]
  };

  try {
    const response = await axios.post('http://localhost:8000/evaluate/full', testData);
    const result = response.data.results[0];
    
    console.log('AI Response:');
    console.log('  final_score:', result.final_decision.final_score);
    console.log('  final_verdict:', result.final_decision.final_verdict);
    console.log('  hiring_recommendation:', result.final_decision.hiring_recommendation);
    console.log('  agent scores:', result.agent_evaluations.map(a => ({ agent: a.agent, score: a.score })));
    
    if (result.final_decision.final_verdict === 'maybe') {
      console.log('\n✅ SUCCESS: Rate-limited candidate now gets "maybe" verdict instead of "rejected"');
    } else if (result.final_decision.final_verdict === 'rejected') {
      console.log('\n⚠️  Still returning "rejected" - may need to check if changes are applied');
    }
    
    // Check agent scores
    const hasNeutralScores = result.agent_evaluations.some(a => a.score === 5.0);
    if (hasNeutralScores) {
      console.log('✅ Agents returning neutral scores (5.0) on errors');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testRateLimitHandling();
