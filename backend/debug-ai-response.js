// Debug script to test actual AI response structure
const axios = require('axios');

async function debugAIResponse() {
  console.log('Testing AI response structure...\n');
  
  const testData = {
    job_description: {
      title: "Senior React Developer",
      company: "TalentForge Inc",
      required_skills: ["React", "JavaScript", "TypeScript"],
      preferred_skills: ["Node.js", "MongoDB"],
      responsibilities: "Build scalable web applications",
      experience_required: "3+ years",
      location: "Remote",
      remote_friendly: true,
      work_mode: "remote"
    },
    applicants: [
      {
        applicant_info: {
          name: "John Doe",
          email: "john@example.com",
          phone: "555-1234",
          experience_years: "5",
          education: "BS Computer Science",
          skills_listed: ["React", "JavaScript", "TypeScript", "Node.js"],
          location: "USA"
        },
        resume: { file_path: "" },
        cover_letter: { 
          text: "I have 5 years of experience building React applications. Passionate about frontend development." 
        },
        github_profile: { url: "" }
      }
    ]
  };

  try {
    const response = await axios.post('http://localhost:8000/evaluate/full', testData, {
      timeout: 60000
    });

    console.log('✅ Response received\n');
    console.log('Status:', response.data.status);
    console.log('Total applicants:', response.data.total_applicants);
    console.log('Results count:', response.data.results?.length);
    
    if (response.data.results && response.data.results.length > 0) {
      const firstResult = response.data.results[0];
      console.log('\n=== First Result Structure ===');
      console.log('Applicant:', firstResult.applicant);
      console.log('Agent evaluations count:', firstResult.agent_evaluations?.length || 0);
      console.log('\n=== Final Decision ===');
      console.log(JSON.stringify(firstResult.final_decision, null, 2));
      
      // Check what fields exist
      console.log('\n=== Available Fields ===');
      if (firstResult.final_decision) {
        console.log('Keys in final_decision:', Object.keys(firstResult.final_decision));
        console.log('overall_score:', firstResult.final_decision.overall_score);
        console.log('recommendation:', firstResult.final_decision.recommendation);
      }
      
      // Check agent evaluations
      if (firstResult.agent_evaluations && firstResult.agent_evaluations.length > 0) {
        console.log('\n=== Sample Agent Evaluation ===');
        console.log(JSON.stringify(firstResult.agent_evaluations[0], null, 2));
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

debugAIResponse();
