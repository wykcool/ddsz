const Character = require('../models/Character');
const LearningRecord = require('../models/LearningRecord');
const User = require('../models/User');
const jimengService = require('../services/jimeng');

// Get random character for testing
exports.getRandomCharacter = async (req, res) => {
  try {
    const level = parseInt(req.query.level) || req.user.level;
    const exclude = req.query.exclude ? req.query.exclude.split(',') : [];

    // Check if user has unlocked this level
    const user = await User.findById(req.user.id);
    if (!user.isLevelUnlocked(level)) {
      return res.status(403).json({
        success: false,
        message: 'This level is not unlocked yet'
      });
    }

    const character = await Character.getRandomByLevel(level, exclude);

    if (!character) {
      return res.status(404).json({
        success: false,
        message: 'No characters available for this level'
      });
    }

    res.json({
      success: true,
      character: {
        id: character._id,
        char: character.char,
        level: character.level
      }
    });
  } catch (error) {
    console.error('Get random character error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching random character'
    });
  }
};

// Get character by ID
exports.getCharacterById = async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);

    if (!character) {
      return res.status(404).json({
        success: false,
        message: 'Character not found'
      });
    }

    // Check if character is in unlocked level
    const user = await User.findById(req.user.id);
    if (!user.isLevelUnlocked(character.level)) {
      return res.status(403).json({
        success: false,
        message: 'This character is not available yet'
      });
    }

    // Get user's learning record for this character
    const learningRecord = await LearningRecord.findOne({
      userId: req.user.id,
      char: character.char
    });

    res.json({
      success: true,
      character: {
        id: character._id,
        char: character.char,
        pinyin: character.pinyin,
        meaning: character.meaning,
        words: character.words,
        examples: character.examples,
        level: character.level,
        radical: character.radical,
        strokes: character.strokes,
        audioUrl: character.audioUrl,
        imageUrl: character.imageUrl,
        status: learningRecord ? learningRecord.status : null,
        learnedAt: learningRecord?.learnedAt
      }
    });
  } catch (error) {
    console.error('Get character error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching character'
    });
  }
};

// Get characters by level
exports.getCharactersByLevel = async (req, res) => {
  try {
    const level = parseInt(req.params.level);

    // Check if user has unlocked this level
    const user = await User.findById(req.user.id);
    if (!user.isLevelUnlocked(level)) {
      return res.status(403).json({
        success: false,
        message: 'This level is not unlocked yet'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const query = { level };
    if (req.query.status) {
      const records = await LearningRecord.find({
        userId: req.user.id,
        status: req.query.status
      });
      const chars = records.map(r => r.char);
      query.char = { $in: chars };
    }

    const characters = await Character.find(query)
      .sort({ frequency: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Character.countDocuments(query);

    // Get learning records for these characters
    const learningRecords = await LearningRecord.find({
      userId: req.user.id,
      charId: { $in: characters.map(c => c._id) }
    });

    const recordMap = {};
    learningRecords.forEach(r => {
      recordMap[r.char] = r.status;
    });

    const charactersWithStatus = characters.map(c => ({
      id: c._id,
      char: c.char,
      pinyin: c.pinyin,
      meaning: c.meaning,
      level: c.level,
      imageUrl: c.imageUrl,
      status: recordMap[c.char] || null
    }));

    res.json({
      success: true,
      characters: charactersWithStatus,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get characters by level error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching characters'
    });
  }
};

// Search characters
exports.searchCharacters = async (req, res) => {
  try {
    const keyword = req.query.q;

    if (!keyword || keyword.length < 1) {
      return res.status(400).json({
        success: false,
        message: 'Search keyword is required'
      });
    }

    const characters = await Character.search(keyword);

    // Filter to only unlocked levels
    const user = await User.findById(req.user.id);
    const filteredCharacters = characters.filter(c =>
      user.isLevelUnlocked(c.level)
    );

    // Get learning records
    const learningRecords = await LearningRecord.find({
      userId: req.user.id,
      char: { $in: filteredCharacters.map(c => c.char) }
    });

    const recordMap = {};
    learningRecords.forEach(r => {
      recordMap[r.char] = r.status;
    });

    const result = filteredCharacters.map(c => ({
      id: c._id,
      char: c.char,
      pinyin: c.pinyin,
      meaning: c.meaning,
      level: c.level,
      status: recordMap[c.char] || null
    }));

    res.json({
      success: true,
      characters: result
    });
  } catch (error) {
    console.error('Search characters error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching characters'
    });
  }
};

// Create character (admin)
exports.createCharacter = async (req, res) => {
  try {
    const { char, pinyin, meaning, words, examples, level, frequency, radical, strokes } = req.body;

    // Check if character already exists
    const existingChar = await Character.findOne({ char });
    if (existingChar) {
      return res.status(400).json({
        success: false,
        message: 'Character already exists'
      });
    }

    const character = await Character.create({
      char,
      pinyin,
      meaning,
      words: words || [],
      examples: examples || [],
      level,
      frequency: frequency || 0,
      radical,
      strokes
    });

    res.status(201).json({
      success: true,
      message: 'Character created successfully',
      character
    });
  } catch (error) {
    console.error('Create character error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating character'
    });
  }
};

// Update character (admin)
exports.updateCharacter = async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);

    if (!character) {
      return res.status(404).json({
        success: false,
        message: 'Character not found'
      });
    }

    const updates = {};
    const allowedUpdates = ['pinyin', 'meaning', 'words', 'examples', 'level', 'frequency', 'radical', 'strokes', 'audioUrl', 'imageUrl', 'isActive'];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    Object.assign(character, updates);
    await character.save();

    res.json({
      success: true,
      message: 'Character updated successfully',
      character
    });
  } catch (error) {
    console.error('Update character error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating character'
    });
  }
};

// Delete character (admin)
exports.deleteCharacter = async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);

    if (!character) {
      return res.status(404).json({
        success: false,
        message: 'Character not found'
      });
    }

    // Delete learning records for this character
    await LearningRecord.deleteMany({ charId: character._id });

    await character.deleteOne();

    res.json({
      success: true,
      message: 'Character deleted successfully'
    });
  } catch (error) {
    console.error('Delete character error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting character'
    });
  }
};

// Batch create characters (admin)
exports.batchCreateCharacters = async (req, res) => {
  try {
    const { characters } = req.body;

    if (!Array.isArray(characters) || characters.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid characters array'
      });
    }

    const results = {
      created: 0,
      updated: 0,
      failed: 0,
      errors: []
    };

    for (const charData of characters) {
      try {
        const existing = await Character.findOne({ char: charData.char });
        if (existing) {
          Object.assign(existing, charData);
          await existing.save();
          results.updated++;
        } else {
          await Character.create(charData);
          results.created++;
        }
      } catch (error) {
        results.failed++;
        results.errors.push({
          char: charData.char,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: 'Batch operation completed',
      results
    });
  } catch (error) {
    console.error('Batch create characters error:', error);
    res.status(500).json({
      success: false,
      message: 'Error in batch operation'
    });
  }
};

// Get characters by sequence (for learning)
exports.getCharactersBySequence = async (req, res) => {
  try {
    const level = parseInt(req.params.level) || req.user.level;

    // Check if user has unlocked this level
    const user = await User.findById(req.user.id);
    if (!user.isLevelUnlocked(level)) {
      return res.status(403).json({
        success: false,
        message: 'This level is not unlocked yet'
      });
    }

    const startIndex = parseInt(req.query.start) || 0;
    const limit = parseInt(req.query.limit) || 1;

    const query = { level, isActive: true };
    const characters = await Character.find(query)
      .sort({ frequency: -1 })
      .skip(startIndex)
      .limit(limit);

    const total = await Character.countDocuments(query);

    // Get learning records for these characters
    const learningRecords = await LearningRecord.find({
      userId: req.user.id,
      charId: { $in: characters.map(c => c._id) }
    });

    const recordMap = {};
    learningRecords.forEach(r => {
      recordMap[r.char] = r.status;
    });

    const charactersWithStatus = characters.map(c => ({
      id: c._id,
      char: c.char,
      pinyin: c.pinyin,
      meaning: c.meaning,
      words: c.words,
      examples: c.examples,
      level: c.level,
      radical: c.radical,
      strokes: c.strokes,
      audioUrl: c.audioUrl,
      imageUrl: c.imageUrl,
      status: recordMap[c.char] || null
    }));

    res.json({
      success: true,
      characters: charactersWithStatus,
      pagination: {
        startIndex,
        limit,
        total,
        currentIndex: startIndex
      }
    });
  } catch (error) {
    console.error('Get characters by sequence error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching characters by sequence'
    });
  }
};

// Get all characters (admin)
exports.getAllCharacters = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.level) query.level = parseInt(req.query.level);
    if (req.query.search) {
      query.$or = [
        { char: { $regex: req.query.search, $options: 'i' } },
        { pinyin: { $regex: req.query.search, $options: 'i' } },
        { meaning: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const characters = await Character.find(query)
      .sort({ level: 1, frequency: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Character.countDocuments(query);

    res.json({
      success: true,
      characters,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all characters error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching characters'
    });
  }
};

// Get total characters count in database
exports.getTotalCharactersCount = async (req, res) => {
  try {
    const total = await Character.countDocuments({ isActive: true });
    res.json({
      success: true,
      total
    });
  } catch (error) {
    console.error('Get total characters count error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching total characters count'
    });
  }
};

// Generate image for character using Jimeng API
exports.generateCharacterImage = async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);

    if (!character) {
      return res.status(404).json({
        success: false,
        message: 'Character not found'
      });
    }

    // Generate image using Jimeng service
    const result = await jimengService.generateCharacterImage(
      character.char,
      character.meaning
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate image',
        error: result.error
      });
    }

    // Get the image URL from result
    if (result.images && result.images.length > 0) {
      // Jimeng returns base64 images, need to convert to data URL
      const base64Image = result.images[0];
      character.imageUrl = `data:image/jpeg;base64,${base64Image}`;
      await character.save();

      res.json({
        success: true,
        message: 'Character image generated successfully',
        imageUrl: character.imageUrl
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'No image returned from API',
        data: result
      });
    }
  } catch (error) {
    console.error('Generate character image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating character image',
      error: error.message
    });
  }
};
