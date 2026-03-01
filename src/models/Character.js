const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema({
  char: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 1,
    maxlength: 1
  },
  pinyin: {
    type: String,
    required: true,
    trim: true
  },
  meaning: {
    type: String,
    required: true,
    trim: true
  },
  words: {
    type: [String],
    default: [],
    validate: {
      validator: function(v) {
        return v.length <= 10;
      },
      message: 'Words array can have maximum 10 items'
    }
  },
  examples: {
    type: [String],
    default: [],
    validate: {
      validator: function(v) {
        return v.length <= 5;
      },
      message: 'Examples array can have maximum 5 items'
    }
  },
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 30,
    index: true
  },
  frequency: {
    type: Number,
    default: 0
  },
  radical: {
    type: String,
    trim: true
  },
  strokes: {
    type: Number
  },
  audioUrl: {
    type: String,
    default: ''
  },
  imageUrl: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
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

// Index for faster queries
characterSchema.index({ char: 1, level: 1 });
characterSchema.index({ level: 1, isActive: 1 });

// Update timestamp on save
characterSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get characters by level
characterSchema.statics.getByLevel = function(level) {
  return this.find({ level, isActive: true }).sort({ frequency: -1 });
};

// Static method to get random character by level
characterSchema.statics.getRandomByLevel = async function(level, excludeChars = []) {
  const query = { level, isActive: true };
  if (excludeChars.length > 0) {
    query.char = { $nin: excludeChars };
  }

  const count = await this.countDocuments(query);
  if (count === 0) {
    return null;
  }

  const random = Math.floor(Math.random() * count);
  return this.findOne(query).skip(random);
};

// Static method to search characters
characterSchema.statics.search = function(keyword) {
  return this.find({
    isActive: true,
    $or: [
      { char: { $regex: keyword, $options: 'i' } },
      { pinyin: { $regex: keyword, $options: 'i' } },
      { meaning: { $regex: keyword, $options: 'i' } },
      { words: { $elemMatch: { $regex: keyword, $options: 'i' } } }
    ]
  }).limit(20);
};

module.exports = mongoose.model('Character', characterSchema);
