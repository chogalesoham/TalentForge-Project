const mongoose = require('mongoose');
const Application = require('./models/Application.model');
const Job = require('./models/Job.model');
require('dotenv').config();

const testApplicants = [
  {
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phone: "555-0101",
    experience_years: 5,
    education: "BS Computer Science, MIT",
    skills_listed: ["React", "JavaScript", "TypeScript", "Node.js", "MongoDB", "AWS"],
    location: "San Francisco, CA",
    cover_letter: "I am a passionate full-stack developer with 5 years of experience building scalable web applications. I have deep expertise in React and modern JavaScript frameworks, and I'm excited about the opportunity to contribute to your team.",
    github_url: "https://github.com/sarahjohnson"
  },
  {
    name: "Michael Chen",
    email: "michael.chen@email.com",
    phone: "555-0102",
    experience_years: 7,
    education: "MS Software Engineering, Stanford",
    skills_listed: ["React", "TypeScript", "GraphQL", "Docker", "Kubernetes", "Python"],
    location: "Seattle, WA",
    cover_letter: "With 7 years of experience in frontend development, I have led multiple teams in building enterprise-grade applications. My expertise in React and TypeScript makes me an ideal candidate for this senior position.",
    github_url: "https://github.com/michaelchen"
  },
  {
    name: "Emily Rodriguez",
    email: "emily.rodriguez@email.com",
    phone: "555-0103",
    experience_years: 3,
    education: "BS Information Technology, UC Berkeley",
    skills_listed: ["React", "JavaScript", "CSS", "HTML", "Redux", "Git"],
    location: "Los Angeles, CA",
    cover_letter: "As a mid-level React developer, I bring strong problem-solving skills and a passion for creating intuitive user interfaces. I have successfully delivered multiple projects on time and within budget.",
    github_url: "https://github.com/emilyrodriguez"
  },
  {
    name: "David Kim",
    email: "david.kim@email.com",
    phone: "555-0104",
    experience_years: 8,
    education: "PhD Computer Science, Carnegie Mellon",
    skills_listed: ["React", "Vue.js", "Angular", "JavaScript", "TypeScript", "WebAssembly"],
    location: "Austin, TX",
    cover_letter: "I am a seasoned frontend architect with extensive experience in building complex, high-performance web applications. My academic background and industry experience make me uniquely qualified for challenging technical roles.",
    github_url: "https://github.com/davidkim"
  },
  {
    name: "Jessica Martinez",
    email: "jessica.martinez@email.com",
    phone: "555-0105",
    experience_years: 2,
    education: "BS Web Development, NYU",
    skills_listed: ["React", "JavaScript", "Bootstrap", "Sass", "jQuery"],
    location: "New York, NY",
    cover_letter: "I recently completed my degree and have 2 years of internship experience. I am eager to learn and grow as a React developer and contribute fresh ideas to your team.",
    github_url: ""
  },
  {
    name: "Robert Thompson",
    email: "robert.thompson@email.com",
    phone: "555-0106",
    experience_years: 6,
    education: "BS Computer Engineering, Georgia Tech",
    skills_listed: ["React", "Next.js", "TypeScript", "TailwindCSS", "PostgreSQL", "Redis"],
    location: "Atlanta, GA",
    cover_letter: "I specialize in building performant, SEO-friendly React applications using Next.js. My experience includes working with major e-commerce platforms serving millions of users daily.",
    github_url: "https://github.com/robertthompson"
  },
  {
    name: "Amanda Foster",
    email: "amanda.foster@email.com",
    phone: "555-0107",
    experience_years: 4,
    education: "BS Computer Science, University of Michigan",
    skills_listed: ["React", "JavaScript", "Node.js", "Express", "MySQL", "Jest"],
    location: "Chicago, IL",
    cover_letter: "With a balanced skillset in both frontend and backend development, I excel at building full-stack applications. My React expertise combined with strong testing practices ensures high-quality deliverables.",
    github_url: "https://github.com/amandafoster"
  },
  {
    name: "Christopher Lee",
    email: "christopher.lee@email.com",
    phone: "555-0108",
    experience_years: 9,
    education: "MS Computer Science, UCLA",
    skills_listed: ["React", "TypeScript", "GraphQL", "Apollo", "Microservices", "Azure"],
    location: "San Diego, CA",
    cover_letter: "As a tech lead with 9 years of experience, I have successfully mentored junior developers while architecting and implementing complex React applications. I thrive in collaborative environments and enjoy solving challenging technical problems.",
    github_url: "https://github.com/christopherlee"
  },
  {
    name: "Lisa Patel",
    email: "lisa.patel@email.com",
    phone: "555-0109",
    experience_years: 1,
    education: "Bootcamp Graduate, General Assembly",
    skills_listed: ["React", "JavaScript", "HTML", "CSS", "Git"],
    location: "Boston, MA",
    cover_letter: "I recently transitioned into tech after completing an intensive bootcamp. While I'm early in my career, I bring strong determination, quick learning ability, and a fresh perspective on modern web development.",
    github_url: ""
  },
  {
    name: "James Wilson",
    email: "james.wilson@email.com",
    phone: "555-0110",
    experience_years: 10,
    education: "BS Software Engineering, UT Austin",
    skills_listed: ["React", "TypeScript", "Redux", "Webpack", "Babel", "CI/CD", "Terraform"],
    location: "Denver, CO",
    cover_letter: "With a decade of experience in frontend development, I have witnessed and contributed to the evolution of JavaScript frameworks. I'm passionate about mentoring, code quality, and building scalable applications that stand the test of time.",
    github_url: "https://github.com/jameswilson"
  }
];

async function createTestApplicants() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find a job to apply to (use the first available job, or specify a jobId)
    console.log('Finding a job for applications...');
    const job = await Job.findOne().sort({ createdAt: -1 });
    
    if (!job) {
      console.error('❌ No jobs found in database. Please create a job first.');
      process.exit(1);
    }

    console.log(`✅ Found job: ${job.title} (ID: ${job._id})\n`);

    // Find recruiter ID from the job
    const recruiterId = job.recruiterId;

    // Check if applications already exist for this job
    const existingAppsCount = await Application.countDocuments({ jobId: job._id });
    console.log(`Existing applications for this job: ${existingAppsCount}\n`);

    if (existingAppsCount >= 10) {
      console.log('⚠️  Job already has 10+ applications. Clearing old applications...');
      await Application.deleteMany({ jobId: job._id });
      console.log('✅ Cleared existing applications\n');
    }

    // Create applications
    console.log('Creating 10 test applicants...\n');
    const applications = [];

    for (let i = 0; i < testApplicants.length; i++) {
      const applicant = testApplicants[i];
      
      const application = new Application({
        jobId: job._id,
        applicantId: new mongoose.Types.ObjectId(), // Mock applicant user ID
        status: 'pending',
        applicant_info: {
          name: applicant.name,
          email: applicant.email,
          phone: applicant.phone,
          experience_years: applicant.experience_years,
          education: applicant.education,
          skills_listed: applicant.skills_listed,
          location: applicant.location
        },
        resume: {
          file_path: `/uploads/resumes/${applicant.name.replace(/ /g, '_')}_Resume.pdf`, // Mock file path
          file_name: `${applicant.name.replace(' ', '_')}_Resume.pdf`,
          uploaded_at: new Date()
        },
        cover_letter: {
          text: applicant.cover_letter
        },
        github_profile: {
          url: applicant.github_url
        },
        job_description: {
          title: job.title,
          company: job.company,
          required_skills: job.requiredSkills || [],
          preferred_skills: job.preferredSkills || [],
          responsibilities: job.description || '',
          experience_required: job.experience || 'Not specified',
          location: job.location || 'Not specified',
          remote_friendly: job.type === 'remote' || job.type === 'hybrid',
          work_mode: job.type || 'on-site'
        },
        appliedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) // Random date within last week
      });

      await application.save();
      applications.push(application);
      
      console.log(`✅ ${i + 1}. Created: ${applicant.name} (${applicant.experience_years} years exp, ${applicant.skills_listed.length} skills)`);
    }

    console.log(`\n✅ Successfully created ${applications.length} test applicants!\n`);
    console.log('📊 Summary:');
    console.log(`   Job: ${job.title}`);
    console.log(`   Job ID: ${job._id}`);
    console.log(`   Total Applicants: ${applications.length}`);
    console.log(`   Experience Range: 1-10 years`);
    console.log(`   Avg Skills per Applicant: ${(testApplicants.reduce((sum, a) => sum + a.skills_listed.length, 0) / testApplicants.length).toFixed(1)}`);
    
    console.log('\n🧪 Ready to test AI Shortlisting!');
    console.log('   1. Open the app as recruiter');
    console.log('   2. Navigate to this job');
    console.log('   3. Tap "Run AI Shortlisting"');
    console.log('   4. Watch the AI agents evaluate all 10 applicants');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
  }
}

// Run the script
createTestApplicants();
