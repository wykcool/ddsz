const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },
  nickname: {
    type: String,
    trim: true,
    maxlength: 30
  },
  avatar: {
    type: String,
    default: ''
  },
  level: {
    type: Number,
    default: 1,
    min: 1,
    max: 30
  },
  unlockedLevels: {
    type: [Number],
    default: [1]
  },
  learnedChars: {
    type: [String],
    default: []
  },
  totalLearned: {
    type: Number,
    default: 0
  },
  lastLearnedChar: {
    type: String,
    default: ''
  },
  lastLearnedIndex: {
    type: Number,
    default: 0
  },
  testScore: {
    type: Number,
    default: 0
  },
  testAttempts: {
    type: Number,
    default: 0
  },
  levelTestScores: {
    type: Object,
    default: {}
  },
  levelTotalTestScore: {
    type: Object,
    default: {}
  },
  totalLearningTime: {
    type: Number,
    default: 0
  },
  levelLearningTime: {
    type: Object,
    default: {}
  },
  stats: {
    known: {
      type: Number,
      default: 0
    },
    unknown: {
      type: Number,
      default: 0
    },
    tested: {
      type: Number,
      default: 0
    }
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  lastLoginAt: {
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

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Update timestamp on save
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to check if a character is learned
userSchema.methods.isCharLearned = function(char) {
  return this.learnedChars.includes(char);
};

// Method to add learned character
userSchema.methods.addLearnedChar = function(char) {
  if (!this.learnedChars.includes(char)) {
    this.learnedChars.push(char);
    this.totalLearned += 1;
  }
};

// Method to unlock a level
userSchema.methods.unlockLevel = function(level) {
  if (!this.unlockedLevels.includes(level)) {
    this.unlockedLevels.push(level);
  }
};

// Method to check if level is unlocked
userSchema.methods.isLevelUnlocked = function(level) {
  return this.unlockedLevels.includes(level);
};

// Virtual for characters to learn
userSchema.virtual('charsToLearn').get(function() {
  return this.level * 100 - this.totalLearned;
});

// Virtual for progress percentage
userSchema.virtual('progressPercent').get(function() {
  return Math.floor((this.totalLearned / (this.level * 100)) * 100);
});

module.exports = mongoose.model('User', userSchema);
