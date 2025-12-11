const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/talentforge';

async function fixApplicantsField() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Update all jobs where applicants is a number
    const result = await mongoose.connection.db.collection('jobs').updateMany(
      { applicants: { $type: 'number' } },
      { $set: { applicants: [] } }
    );

    console.log('✅ Updated', result.modifiedCount, 'job documents');
    console.log('📊 Matched:', result.matchedCount, 'documents');

    await mongoose.disconnect();
    console.log('✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixApplicantsField();
