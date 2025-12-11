// Simulate backend shortlisting logic to verify fix
console.log('Simulating Backend Shortlisting Logic\n');

// Simulated AI response (rate-limited scenario)
const result = {
  applicant: "Test Candidate",
  agent_evaluations: [
    { agent: 'resume_agent', score: 5 },
    { agent: 'cover_letter_agent', score: 5 },
    { agent: 'jd_match_agent', score: undefined },
    { agent: 'github_agent', score: 0 },
    { agent: 'location_agent', score: undefined },
    { agent: 'fairness_agent', score: undefined }
  ],
  final_decision: {
    final_score: 5,
    final_verdict: 'maybe',
    hiring_recommendation: 'maybe',
    key_strengths: ['Manual review required'],
    key_concerns: ['AI analysis temporarily unavailable']
  }
};

// Applicant data for fallback
const applicant = {
  applicant_info: {
    name: 'Test Candidate',
    experience_years: 5,
    skills_listed: ['React', 'JavaScript', 'TypeScript', 'Node.js']
  }
};

// Backend logic (from shortlist.controller.js)
const finalDecision = result.final_decision || {};
let rawScore = finalDecision.final_score || 0;

console.log('Step 1: Extract final_score');
console.log(`  final_score from AI: ${rawScore}`);

if (rawScore === 0 && result.agent_evaluations && result.agent_evaluations.length > 0) {
  const agentScores = result.agent_evaluations
    .filter(agent => agent.score !== undefined && agent.score > 0)
    .map(agent => agent.score);
  
  console.log('\nStep 2: Fallback to agent scores');
  console.log(`  Valid agent scores: ${JSON.stringify(agentScores)}`);
  
  if (agentScores.length > 0) {
    rawScore = agentScores.reduce((sum, score) => sum + score, 0) / agentScores.length;
    console.log(`  Calculated average: ${rawScore}`);
  } else {
    // Experience-based fallback
    const yearsExp = applicant.applicant_info?.experience_years || 0;
    const skillsCount = applicant.applicant_info?.skills_listed?.length || 0;
    rawScore = Math.min(5, yearsExp * 0.5) + Math.min(3, skillsCount * 0.5);
    console.log(`  Experience-based fallback: ${yearsExp} years, ${skillsCount} skills => ${rawScore}`);
  }
}

if (rawScore === 0) {
  rawScore = 5.0;
  console.log('  Assigning neutral fallback: 5.0');
}

const aiScore = rawScore <= 10 ? rawScore * 10 : rawScore;
console.log(`\nStep 3: Convert to 0-100 scale: ${aiScore}%`);

// Map recommendation
const hiringRec = (finalDecision.hiring_recommendation || 'maybe').toLowerCase();
let recommendation = 'MAYBE';

if (hiringRec === 'strong_yes' || finalDecision.final_verdict === 'shortlisted') {
  recommendation = 'STRONG_HIRE';
} else if (hiringRec === 'yes') {
  recommendation = 'HIRE';
} else if (hiringRec === 'no' || hiringRec === 'strong_no') {
  recommendation = 'NO_HIRE';
}

console.log(`Step 4: Map recommendation: ${hiringRec} => ${recommendation}`);

// Shortlisting decision
const hasRateLimitError = finalDecision.key_concerns?.some(c => 
  c.includes('Rate limit') || c.includes('API error') || c.includes('temporarily unavailable')
);

console.log(`\nStep 5: Check shortlisting criteria`);
console.log(`  aiScore >= 40: ${aiScore >= 40}`);
console.log(`  final_verdict === 'maybe': ${finalDecision.final_verdict === 'maybe'}`);
console.log(`  recommendation === 'MAYBE': ${recommendation === 'MAYBE'}`);
console.log(`  hasRateLimitError: ${hasRateLimitError}`);

const shouldShortlist = 
  aiScore >= 40 || 
  finalDecision.final_verdict === 'shortlisted' ||
  finalDecision.final_verdict === 'maybe' ||
  recommendation === 'STRONG_HIRE' || 
  recommendation === 'HIRE' ||
  recommendation === 'MAYBE' ||
  (hasRateLimitError && aiScore >= 35);

console.log(`\n${'='.repeat(50)}`);
if (shouldShortlist) {
  console.log('✅ RESULT: Candidate WILL BE SHORTLISTED');
  console.log(`   Score: ${aiScore}%`);
  console.log(`   Recommendation: ${recommendation}`);
} else {
  console.log('❌ RESULT: Candidate will NOT be shortlisted');
}
console.log('='.repeat(50));
