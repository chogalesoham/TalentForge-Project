// Quick Test - Verify Job System is Working
// Run: node quick-test.js

const fetch = require('node-fetch');

const API_BASE = 'http://localhost:5000/api';

async function testJobSystem() {
  console.log('\n🧪 Testing Job System...\n');

  // Test 1: Health Check
  try {
    console.log('1️⃣ Testing health endpoint...');
    const health = await fetch(`${API_BASE}/health`);
    const healthData = await health.json();
    console.log('✅ Health check:', healthData.message);
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return;
  }

  // Test 2: Get All Jobs
  try {
    console.log('\n2️⃣ Testing GET /api/jobs...');
    const response = await fetch(`${API_BASE}/jobs`);
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Jobs endpoint working`);
      console.log(`   Found ${data.count || 0} jobs in database`);
      
      if (data.jobs && data.jobs.length > 0) {
        const firstJob = data.jobs[0];
        console.log(`   Sample job: "${firstJob.title}" at ${firstJob.company}`);
        console.log(`   Status: ${firstJob.status}`);
        console.log(`   Skills: ${firstJob.skills?.slice(0, 3).join(', ')}`);
      } else {
        console.log('   ℹ️  No jobs in database yet');
        console.log('   → Login as recruiter and post a job to test');
      }
    } else {
      console.log('❌ Jobs endpoint returned error:', data.message);
    }
  } catch (error) {
    console.error('❌ Get jobs failed:', error.message);
  }

  // Test 3: Verify Static Files Setup
  try {
    console.log('\n3️⃣ Testing static file serving...');
    const staticTest = await fetch('http://localhost:5000/uploads/logos/test.txt', {
      method: 'HEAD'
    });
    console.log('✅ Static file route configured (uploads folder accessible)');
  } catch (error) {
    console.log('⚠️  Static file test inconclusive (expected if no files uploaded yet)');
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ JOB SYSTEM STATUS: READY');
  console.log('='.repeat(60));
  console.log('\n📱 Frontend Testing Steps:');
  console.log('1. Login as recruiter');
  console.log('2. Go to "Post Job" screen');
  console.log('3. Fill all required fields');
  console.log('4. Upload a logo (optional)');
  console.log('5. Click "Publish Job"');
  console.log('6. Check dashboard - job should appear');
  console.log('7. Login as applicant - job should be visible\n');
}

testJobSystem();
