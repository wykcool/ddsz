const mongoose = require('mongoose');
const User = require('./src/models/User');

mongoose.connect('mongodb://localhost:27017/literacy-app')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

async function cleanLevel2Score() {
  try {
    // Find and update users to reset level 2 test scores
    const result = await User.updateMany(
      {},
      {
        $unset: {
          'levelTestScores.2': 1,
          'levelTotalTestScore.2': 1
        }
      }
    );
    console.log('Cleaned level 2 test scores for', result.modifiedCount, 'users');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

cleanLevel2Score();
