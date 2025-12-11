// Quick test script to verify AI service is accessible
const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_ML_SERVICE_URL || 'http://localhost:8000';

async function testAIService() {
  console.log('Testing AI/ML Service...');
  console.log('URL:', AI_SERVICE_URL);
  
  try {
    // Test health endpoint
    console.log('\n1. Testing health endpoint...');
    const health = await axios.get(`${AI_SERVICE_URL}/health`);
    console.log('✅ Health check passed:', health.data);
    
    // Test evaluate endpoint with minimal data
    console.log('\n2. Testing evaluate endpoint...');
    const testData = {
      job_description: {
        title: "React Developer",
        company: "Test Company",
        required_skills: ["React", "JavaScript"],
        preferred_skills: ["TypeScript"],
        responsibilities: "Build web applications",
        experience_required: "2+ years",
        location: "Remote",
        remote_friendly: true,
        work_mode: "remote"
      },
      applicants: [
        {
          applicant_info: {
            name: "Test User",
            email: "test@example.com",
            phone: "123-456-7890",
            experience_years: "3",
            education: "Bachelor's in Computer Science",
            skills_listed: ["React", "JavaScript", "Node.js"],
            location: "Remote"
          },
          resume: { 
            file_path: "" 
          },
          cover_letter: { 
            text: "I am passionate about React development and have 3 years of experience building modern web applications." 
          },
          github_profile: { 
            url: "" 
          }
        }
      ]
    };
    
    const response = await axios.post(`${AI_SERVICE_URL}/evaluate/full`, testData, {
      timeout: 60000
    });
    
    console.log('✅ Evaluate endpoint passed');
    console.log('Results count:', response.data.results?.length || 0);
    
    if (response.data.results && response.data.results.length > 0) {
      const firstResult = response.data.results[0];
      console.log('Sample result:', {
        overall_score: firstResult.final_decision?.overall_score,
        recommendation: firstResult.final_decision?.recommendation,
        agents_count: firstResult.agent_evaluations?.length || 0
      });
    }
    
    console.log('\n✅ All tests passed! AI service is working correctly.');
    
  } catch (error) {
    console.error('\n❌ AI Service Test Failed:');
    if (error.code === 'ECONNREFUSED') {
      console.error('Cannot connect to AI service. Make sure Docker container is running:');
      console.error('  docker ps | findstr talentforge-ai-ml');
    } else if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
    process.exit(1);
  }
}

testAIService();
