const mongoose = require('mongoose');

const dailyStatsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    index: true
  },
  stats: {
    charsLearned: {
      type: Number,
      default: 0
    },
    charsTested: {
      type: Number,
      default: 0
    },
    known: {
      type: Number,
      default: 0
    },
    unknown: {
      type: Number,
      default: 0
    },
    timeSpent: {
      type: Number,
      default: 0
    },
    levelsCompleted: {
      type: Number,
      default: 0
    }
  },
  sessionData: {
    type: [{
      startTime: Date,
      endTime: Date,
      charsTested: Number,
      charsLearned: Number
    }],
    default: []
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

// Compound index for unique user-date records
dailyStatsSchema.index({ userId: 1, date: 1 }, { unique: true });

// Update timestamp on save
dailyStatsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get or create daily stats
dailyStatsSchema.statics.getOrCreate = async function(userId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let stats = await this.findOne({ userId, date: today });
  if (!stats) {
    stats = new this({ userId, date: today });
    await stats.save();
  }
  return stats;
};

// Static method to update daily stats
dailyStatsSchema.statics.updateStats = async function(userId, updateData) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const stats = await this.findOneAndUpdate(
    { userId, date: today },
    { $inc: updateData },
    { upsert: true, new: true }
  );
  return stats;
};

// Static method to get user's stats history
dailyStatsSchema.statics.getUserHistory = function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  return this.find({
    userId,
    date: { $gte: startDate }
  }).sort({ date: 1 });
};

// Static method to get user's total stats
dailyStatsSchema.statics.getUserTotalStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: null,
        totalCharsLearned: { $sum: '$stats.charsLearned' },
        totalCharsTested: { $sum: '$stats.charsTested' },
        totalKnown: { $sum: '$stats.known' },
        totalUnknown: { $sum: '$stats.unknown' },
        totalTimeSpent: { $sum: '$stats.timeSpent' },
        totalLevelsCompleted: { $sum: '$stats.levelsCompleted' },
        daysActive: { $sum: 1 }
      }
    }
  ]);

  return stats[0] || {
    totalCharsLearned: 0,
    totalCharsTested: 0,
    totalKnown: 0,
    totalUnknown: 0,
    totalTimeSpent: 0,
    totalLevelsCompleted: 0,
    daysActive: 0
  };
};

module.exports = mongoose.model('DailyStats', dailyStatsSchema);
