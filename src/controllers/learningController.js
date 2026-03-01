const LearningRecord = require('../models/LearningRecord');
const Character = require('../models/Character');
const User = require('../models/User');
const DailyStats = require('../models/DailyStats');
const TestRecord = require('../models/TestRecord');
const { learningService } = require('../services/learningService');

// Record learning result (know/don't know)
exports.recordResult = async (req, res) => {
  try {
    const { charId, status } = req.body;

    if (!['known', 'unknown'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "known" or "unknown"'
      });
    }

    const character = await Character.findById(charId);
    if (!character) {
      return res.status(404).json({
        success: false,
        message: 'Character not found'
      });
    }

    // Create or update learning record
    await LearningRecord.updateRecord(
      req.user.id,
      charId,
      character.char,
      character.level,
      status
    );

    // Update user stats
    const user = await User.findById(req.user.id);
    user.stats.known = await LearningRecord.countDocuments({ userId: req.user.id, status: 'known' });
    user.stats.unknown = await LearningRecord.countDocuments({ userId: req.user.id, status: 'unknown' });
    user.stats.tested = await LearningRecord.countDocuments({ userId: req.user.id });
    await user.save();

    // Update daily stats
    await DailyStats.updateStats(req.user.id, {
      'stats.charsTested': 1,
      [`stats.${status}`]: 1
    });

    res.json({
      success: true,
      message: 'Record saved successfully',
      status
    });
  } catch (error) {
    console.error('Record result error:', error);
    res.status(500).json({
      success: false,
      message: 'Error recording result'
    });
  }
};

// Mark character as learned
exports.markAsLearned = async (req, res) => {
  try {
    const { charId } = req.params;

    const character = await Character.findById(charId);
    if (!character) {
      return res.status(404).json({
        success: false,
        message: 'Character not found'
      });
    }

    // Update learning record
    await LearningRecord.updateRecord(
      req.user.id,
      charId,
      character.char,
      character.level,
      'learned'
    );

    // Update user
    const user = await User.findById(req.user.id);
    user.addLearnedChar(character.char);
    await user.save();

    // Update daily stats
    await DailyStats.updateStats(req.user.id, {
      'stats.charsLearned': 1
    });

    // Check if level is complete
    const levelComplete = await learningService.checkLevelComplete(req.user.id, character.level);

    res.json({
      success: true,
      message: 'Character marked as learned',
      levelComplete
    });
  } catch (error) {
    console.error('Mark as learned error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking character as learned'
    });
  }
};

// Unlock next level
exports.unlockLevel = async (req, res) => {
  try {
    const result = await learningService.unlockNextLevel(req.user.id);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    res.json({
      success: true,
      message: result.message,
      currentLevel: result.currentLevel,
      unlockedLevels: result.unlockedLevels
    });
  } catch (error) {
    console.error('Unlock level error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unlocking level'
    });
  }
};

// Unlock next level only (without upgrading)
exports.unlockLevelOnly = async (req, res) => {
  try {
    const { level } = req.body;
    const result = await learningService.unlockNextLevelOnly(req.user.id, level);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    res.json({
      success: true,
      message: result.message,
      currentLevel: result.currentLevel,
      unlockedLevels: result.unlockedLevels
    });
  } catch (error) {
    console.error('Unlock level only error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unlocking level'
    });
  }
};

// Check level completion
exports.checkLevelStatus = async (req, res) => {
  try {
    const level = parseInt(req.params.level) || req.user.level;

    const isComplete = await learningService.checkLevelComplete(req.user.id, level);

    const levelChars = await Character.find({ level, isActive: true });
    // Count all tested characters (known, unknown, or learned)
    const testedRecords = await LearningRecord.find({
      userId: req.user.id,
      level
    });
    // Count specifically learned characters
    const learnedRecords = await LearningRecord.find({
      userId: req.user.id,
      level,
      status: 'learned'
    });

    res.json({
      success: true,
      level,
      isComplete,
      progress: {
        total: levelChars.length,
        tested: testedRecords.length,
        learned: learnedRecords.length,
        percent: Math.floor((testedRecords.length / levelChars.length) * 100)
      }
    });
  } catch (error) {
    console.error('Check level status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking level status'
    });
  }
};

// Get learned characters
exports.getLearnedCharacters = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const level = parseInt(req.query.level) || user.level; // 默认返回当前级别的
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // 从 LearningRecord 表获取本级的已学汉字，按 frequency 倒序排列（即学习顺序）
    const learnedRecords = await LearningRecord.find({
      userId: req.user.id,
      level,
      status: 'learned'
    })
      .sort({ learnedAt: -1 });

    // 获取字符详情
    const learnedChars = learnedRecords.map(r => r.char);
    const characters = await Character.find({
      char: { $in: learnedChars },
      level: level,
      isActive: true
    })
      .sort({ frequency: -1 })
      .skip(skip)
      .limit(limit);

    // 计算本级已学汉字总数
    const learnedInLevel = learnedRecords.length;

    res.json({
      success: true,
      level,
      characters,
      pagination: {
        page,
        limit,
        total: learnedInLevel,
        pages: Math.ceil(learnedInLevel / limit)
      }
    });
  } catch (error) {
    console.error('Get learned characters error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching learned characters'
    });
  }
};

// Get learning history
exports.getHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const query = { userId: req.user.id };
    if (req.query.status) query.status = req.query.status;
    if (req.query.level) query.level = parseInt(req.query.level);

    const records = await LearningRecord.find(query)
      .populate('charId', 'char pinyin meaning level')
      .sort({ lastTestedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await LearningRecord.countDocuments(query);

    res.json({
      success: true,
      records,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching learning history'
    });
  }
};

// Continue learning (from last position)
exports.continueLearning = async (req, res) => {
  try {
    // Get level from params, default to current user level
    const levelParam = req.params.level;
    let level = levelParam ? parseInt(levelParam) : null;

    // Reload user to get latest data
    const user = await User.findById(req.user.id);

    console.log('Continue learning - user.level:', user.level, 'user.unlockedLevels:', user.unlockedLevels, 'user.lastLearnedIndex:', user.lastLearnedIndex);
    console.log('Continue learning - levelParam:', levelParam, 'final level:', level);

    // Use the explicitly passed level, or fall back to user's current level
    if (level === null) {
      level = user.level;
    }

    // Check if level is unlocked
    if (!user.unlockedLevels.includes(level)) {
      return res.status(403).json({
        success: false,
        message: 'This level is not unlocked yet'
      });
    }

    // Get all characters for this level
    const allLevelChars = await Character.find({ level, isActive: true })
      .sort({ frequency: -1 });

    // Get all learning records for this level (both learned and unknown)
    const learningRecords = await LearningRecord.find({
      userId: req.user.id,
      level: level
    });

    // Find characters that have been studied (learned or unknown)
    const studiedChars = new Set(learningRecords.map(r => r.char));

    // Find the first unlearned character
    let nextCharacter = null;
    let nextIndex = 0;

    console.log('Continue learning - allLevelChars length:', allLevelChars.length);
    console.log('Continue learning - learningRecords length:', learningRecords.length);
    console.log('Continue learning - learningRecords:', learningRecords.map(r => ({ char: r.char, status: r.status })));

    for (let i = 0; i < allLevelChars.length; i++) {
      if (!studiedChars.has(allLevelChars[i].char)) {
        nextCharacter = allLevelChars[i];
        nextIndex = i;
        break;
      }
    }

    console.log('Continue learning - studiedChars size:', studiedChars.size);
    console.log('Continue learning - nextCharacter:', nextCharacter?.char, 'nextIndex:', nextIndex);

    // If no unlearned character found
    if (!nextCharacter) {
      return res.json({
        success: true,
        completed: true,
        message: '你已经学完本级全部内容，赶紧去测试一下吧',
        character: null
      });
    }

    // Get learning record for this character
    const learningRecord = await LearningRecord.findOne({
      userId: req.user.id,
      char: nextCharacter.char
    });

    // Update user's last learned position
    user.lastLearnedChar = nextCharacter.char;
    user.lastLearnedIndex = nextIndex;
    await user.save();

    res.json({
      success: true,
      completed: false,
      character: {
        id: nextCharacter._id,
        char: nextCharacter.char,
        pinyin: nextCharacter.pinyin,
        meaning: nextCharacter.meaning,
        words: nextCharacter.words,
        examples: nextCharacter.examples,
        level: nextCharacter.level,
        radical: nextCharacter.radical,
        strokes: nextCharacter.strokes,
        audioUrl: nextCharacter.audioUrl,
        status: learningRecord ? learningRecord.status : null,
        learnedAt: learningRecord?.learnedAt,
        currentIndex: nextIndex
      }
    });
  } catch (error) {
    console.error('Continue learning error:', error);
    res.status(500).json({
      success: false,
      message: 'Error continuing learning'
    });
  }
};

// Mark learning progress
exports.markProgress = async (req, res) => {
  try {
    const { charId } = req.params;
    const { char } = req.body;

    const character = await Character.findById(charId);
    if (!character) {
      return res.status(404).json({
        success: false,
        message: 'Character not found'
      });
    }

    // Update learning record
    await LearningRecord.updateRecord(
      req.user.id,
      charId,
      character.char,
      character.level,
      'learned'
    );

    // Update user
    const user = await User.findById(req.user.id);
    user.addLearnedChar(character.char);

    // Update last learned position if this is the current level
    if (character.level === user.level) {
      user.lastLearnedChar = character.char;
      user.lastLearnedIndex += 1;
    }

    await user.save();

    // Update daily stats
    await DailyStats.updateStats(req.user.id, {
      'stats.charsLearned': 1
    });

    // Check if there are more characters in this level
    const totalInLevel = await Character.countDocuments({ level: character.level, isActive: true });
    const completed = user.lastLearnedIndex >= totalInLevel;

    res.json({
      success: true,
      message: 'Progress saved',
      completed,
      nextIndex: user.lastLearnedIndex
    });
  } catch (error) {
    console.error('Mark progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking progress'
    });
  }
};

// Check test eligibility
exports.checkTestEligibility = async (req, res) => {
  try {
    const level = parseInt(req.params.level);
    console.log('checkTestEligibility - level from params:', level);

    const user = await User.findById(req.user.id);

    if (!user.isLevelUnlocked(level)) {
      return res.status(403).json({
        success: false,
        message: 'This level is not unlocked yet'
      });
    }

    // Get total characters in level
    const totalInLevel = await Character.countDocuments({ level, isActive: true });

    // Get learned characters count
    const learnedInLevel = await LearningRecord.countDocuments({
      userId: req.user.id,
      level,
      status: 'learned'
    });

    const progressPercent = Math.floor((learnedInLevel / totalInLevel) * 100);
    // 只要至少有50个已学汉字就可以测试（测试生成需要至少50个）
    const isEligible = learnedInLevel >= 50;

    res.json({
      success: true,
      eligible: isEligible,
      progressPercent,
      learnedInLevel,
      totalInLevel
    });
  } catch (error) {
    console.error('Check test eligibility error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking test eligibility'
    });
  }
};

// Generate test questions
exports.generateTestQuestions = async (req, res) => {
  try {
    const level = parseInt(req.params.level) || req.user.level;
    const user = await User.findById(req.user.id);

    if (!user.isLevelUnlocked(level)) {
      return res.status(403).json({
        success: false,
        message: 'This level is not unlocked yet'
      });
    }

    // Get all learned characters for this level
    const learnedRecords = await LearningRecord.find({
      userId: req.user.id,
      level,
      status: 'learned'
    });

    if (learnedRecords.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Need at least 5 learned characters to generate test'
      });
    }

    const learnedChars = learnedRecords.map(r => r.char);

    // Shuffle learned chars
    const shuffled = [...learnedChars].sort(() => Math.random() - 0.5);

    // Select up to 10 characters for questions
    const questionCount = Math.min(10, shuffled.length);
    const selectedChars = shuffled.slice(0, questionCount);

    // Generate questions with 5 options each
    const questions = [];

    for (const correctChar of selectedChars) {
      // Get the correct character's pinyin
      const correctCharacterDoc = await Character.findOne({ char: correctChar });

      // Get 4 other random characters as options, excluding same pinyin
      const allChars = await Character.find({
        level,
        char: { $ne: correctChar },
        pinyin: { $ne: correctCharacterDoc?.pinyin },
        isActive: true
      });

      // If not enough chars in same level, get from other levels
      let options = [];
      if (allChars.length >= 4) {
        options = [...allChars]
          .sort(() => Math.random() - 0.5)
          .slice(0, 4)
          .map(c => c.char);
      } else {
        // Get from other levels, excluding same pinyin
        const otherLevelChars = await Character.find({
          level: { $ne: level },
          char: { $ne: correctChar },
          pinyin: { $ne: correctCharacterDoc?.pinyin },
          isActive: true
        });
        options = [...allChars, ...otherLevelChars]
          .sort(() => Math.random() - 0.5)
          .slice(0, 4)
          .map(c => c.char);
      }

      // Add correct answer to options
      options.push(correctChar);

      // Shuffle options
      options.sort(() => Math.random() - 0.5);

      questions.push({
        char: correctChar,
        options
      });
    }

    res.json({
      success: true,
      questions,
      totalQuestions: questions.length
    });
  } catch (error) {
    console.error('Generate test questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating test questions'
    });
  }
};

// Record learning time
exports.recordLearningTime = async (req, res) => {
  try {
    const { duration, level } = req.body; // duration in minutes, level optional

    if (duration < 0) {
      return res.status(400).json({
        success: false,
        message: 'Duration must be positive'
      });
    }

    const user = await User.findById(req.user.id);
    const roundedDuration = Math.max(1, Math.round(duration));

    // Update total learning time
    user.totalLearningTime = (user.totalLearningTime || 0) + roundedDuration;

    // Update level learning time if level is provided
    if (level) {
      const levelKey = String(level);
      if (!user.levelLearningTime) {
        user.levelLearningTime = {};
      }
      user.levelLearningTime[levelKey] = (user.levelLearningTime[levelKey] || 0) + roundedDuration;
    }

    await user.save();

    res.json({
      success: true,
      totalLearningTime: user.totalLearningTime,
      levelLearningTime: user.levelLearningTime
    });
  } catch (error) {
    console.error('Record learning time error:', error);
    res.status(500).json({
      success: false,
      message: 'Error recording learning time'
    });
  }
};

// Submit test
exports.submitTest = async (req, res) => {
  try {
    const level = req.body.level;
    const questions = req.body.questions;
    console.log('Submit test request:', { level, questionsCount: questions?.length });

    if (!questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No questions provided'
      });
    }

    let correctCount = 0;
    const totalQuestions = questions.length;

    // Process each question
    const processedQuestions = questions.map(q => {
      const isCorrect = q.userAnswer === q.correctAnswer;
      if (isCorrect) correctCount++;

      return {
        char: q.char,
        options: q.options,
        userAnswer: q.userAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect
      };
    });

    // Calculate score (11 points per question, max 110 points)
    const score = correctCount * 11;

    // Create test record
    const testRecord = await TestRecord.create({
      userId: req.user.id,
      level,
      score,
      totalQuestions,
      correctAnswers: correctCount,
      questions: processedQuestions
    });

    console.log('Submitting test - score:', score);

    // Load user to get current levelTotalTestScore
    const user = await User.findById(req.user.id);

    // Update user's test score and attempts using atomic update
    const levelKey = String(level);
    const currentTotalScore = (user.levelTotalTestScore && user.levelTotalTestScore[levelKey]) || 0;
    const newTotalScore = currentTotalScore + score;

    const updateResult = await User.findOneAndUpdate(
      { _id: req.user.id },
      {
        $set: {
          [`levelTestScores.${levelKey}`]: score,
          [`levelTotalTestScore.${levelKey}`]: newTotalScore
        },
        $inc: { testAttempts: 1, totalTestScore: score },
        $max: { testScore: score }
      },
      { new: true }
    );

    console.log('Update result:', updateResult);
    console.log('Updated levelTestScores:', updateResult?.levelTestScores);
    console.log('Updated levelTotalTestScore:', updateResult?.levelTotalTestScore);

    // Force Mongoose to track the change
    if (updateResult && updateResult.markModified) {
      await updateResult.save();
    }

    res.json({
      success: true,
      score,
      totalQuestions,
      correctAnswers: correctCount,
      completed: score === 110
    });
  } catch (error) {
    console.error('Submit test error:', error);
    console.error('Error stack:', error.stack);
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      code: error.code
    });
    res.status(500).json({
      success: false,
      message: 'Error submitting test',
      error: error.message
    });
  }
};

// Get unknown characters for current level
exports.getUnknownChars = async (req, res) => {
  try {
    const level = parseInt(req.params.level);
    
    // Get all learning records for this level with status 'unknown'
    const unknownRecords = await LearningRecord.find({
      userId: req.user.id,
      level: level,
      status: 'unknown'
    }).sort({ createdAt: -1 });
    
    const unknownChars = unknownRecords.map(r => ({
      char: r.char,
      id: r.charId
    }));
    
    res.json({
      success: true,
      unknownChars
    });
  } catch (error) {
    console.error('Get unknown chars error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching unknown characters'
    });
  }
};

// Review unknown characters (mark them for relearning)
exports.reviewUnknownChars = async (req, res) => {
  try {
    const { charIds } = req.body;
    
    if (!charIds || charIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No character IDs provided'
      });
    }
    
    // Update learning records from 'unknown' to null status
    const result = await LearningRecord.updateMany(
      { userId: req.user.id, level: parseInt(req.params.level), status: 'unknown' },
      { $set: { status: null } },
      { multi: true }
    );
    
    res.json({
      success: true,
      message: 'Unknown characters marked for review'
    });
  } catch (error) {
    console.error('Review unknown chars error:', error);
    res.status(500).json({
      success: false,
      message: 'Error reviewing unknown characters'
    });
  }
};

// Reset unknown characters (delete unknown status records)
exports.resetUnknownChars = async (req, res) => {
  try {
    const level = parseInt(req.params.level);
    
    // Delete all learning records with status 'unknown' for this level
    await LearningRecord.deleteMany({
      userId: req.user.id,
      level: level,
      status: 'unknown'
    });
    
    res.json({
      success: true,
      message: 'Unknown characters reset'
    });
  } catch (error) {
    console.error('Reset unknown chars error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting unknown characters'
    });
  }
};
