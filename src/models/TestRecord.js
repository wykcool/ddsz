const mongoose = require('mongoose');

const testRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 30
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 110
  },
  totalQuestions: {
    type: Number,
    required: true,
    default: 10
  },
  correctAnswers: {
    type: Number,
    required: true
  },
  completedAt: {
    type: Date,
    default: Date.now
  },
  questions: [{
    char: {
      type: String,
      required: true
    },
    options: [{
      type: String
    }],
    userAnswer: {
      type: String
    },
    correctAnswer: {
      type: String,
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for queries
testRecordSchema.index({ userId: 1, level: 1 });
testRecordSchema.index({ userId: 1, completedAt: -1 });

// Static method to get user's best score for a level
testRecordSchema.statics.getBestScoreForLevel = async function(userId, level) {
  const record = await this.findOne({ userId, level }).sort({ score: -1 });
  return record ? record.score : 0;
};

// Static method to get user's test records for a level
testRecordSchema.statics.getUserTestRecords = async function(userId, level) {
  return this.find({ userId, level }).sort({ completedAt: -1 });
};

module.exports = mongoose.model('TestRecord', testRecordSchema);
