const mongoose = require('mongoose');

const learningRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  charId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Character',
    required: true
  },
  char: {
    type: String,
    required: true
  },
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 30
  },
  status: {
    type: String,
    required: true,
    enum: ['known', 'unknown', 'learned']
  },
  testedCount: {
    type: Number,
    default: 1
  },
  lastTestedAt: {
    type: Date,
    default: Date.now
  },
  learnedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for unique user-character records
learningRecordSchema.index({ userId: 1, char: 1 }, { unique: true });

// Index for queries
learningRecordSchema.index({ userId: 1, status: 1 });
learningRecordSchema.index({ userId: 1, level: 1 });

// Update timestamp on save
learningRecordSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get user's records by level
learningRecordSchema.statics.getUserRecordsByLevel = function(userId, level) {
  return this.find({ userId, level });
};

// Static method to get user's records by status
learningRecordSchema.statics.getUserRecordsByStatus = function(userId, status) {
  return this.find({ userId, status });
};

// Static method to update or create record
learningRecordSchema.statics.updateRecord = async function(userId, charId, char, level, status) {
  const record = await this.findOneAndUpdate(
    { userId, char },
    {
      userId,
      charId,
      char,
      level,
      status,
      $inc: { testedCount: 1 },
      lastTestedAt: Date.now(),
      learnedAt: status === 'learned' ? Date.now() : undefined
    },
    { upsert: true, new: true }
  );
  return record;
};

// Static method to get user statistics
learningRecordSchema.statics.getUserStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: null,
        known: { $sum: { $cond: [{ $eq: ['$status', 'known'] }, 1, 0] } },
        unknown: { $sum: { $cond: [{ $eq: ['$status', 'unknown'] }, 1, 0] } },
        learned: { $sum: { $cond: [{ $eq: ['$status', 'learned'] }, 1, 0] } },
        tested: { $sum: 1 }
      }
    }
  ]);

  return stats[0] || { known: 0, unknown: 0, learned: 0, tested: 0 };
};

module.exports = mongoose.model('LearningRecord', learningRecordSchema);
