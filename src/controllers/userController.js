const User = require('../models/User');
const LearningRecord = require('../models/LearningRecord');
const DailyStats = require('../models/DailyStats');
const Character = require('../models/Character');
const TestRecord = require('../models/TestRecord');

// Get user progress
exports.getProgress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    // Use requested level or fall back to user's level
    const requestedLevel = req.query.level ? parseInt(req.query.level) : null;
    const level = requestedLevel || user.level;

    // Get learning records for the specified level
    const records = await LearningRecord.find({
      userId: req.user.id,
      level: level
    });

    // Get characters for the specified level
    const levelChars = await Character.find({ level: level });

    // Calculate progress
    const learnedInLevel = records.filter(r => r.status === 'learned').length;
    const knownInLevel = records.filter(r => r.status === 'known').length;
    const unknownInLevel = records.filter(r => r.status === 'unknown').length;
    const testedInLevel = records.length;
    const totalInLevel = levelChars.length;

    // Get daily stats
    const dailyStats = await DailyStats.getUserHistory(req.user.id, 7);
    const totalStats = await DailyStats.getUserTotalStats(req.user.id);

    const levelKey = String(level);
    const testScore = user.levelTestScores ? (user.levelTestScores[levelKey] || 0) : 0;
    const totalTestScore = user.levelTotalTestScore ? (user.levelTotalTestScore[levelKey] || 0) : 0;
    const learningTime = user.levelLearningTime ? (user.levelLearningTime[levelKey] || 0) : 0;

    console.log('getProgress - user.levelTestScores:', user.levelTestScores);
    console.log('getProgress - user.levelTotalTestScore:', user.levelTotalTestScore);
    console.log('getProgress - levelLearningTime:', user.levelLearningTime);
    console.log('getProgress - levelKey:', levelKey, 'testScore:', testScore, 'totalTestScore:', totalTestScore, 'learningTime:', learningTime);

    res.json({
      success: true,
      progress: {
        currentLevel: level,
        unlockedLevels: user.unlockedLevels,
        totalLearned: user.totalLearned,
        learnedInLevel,
        knownInLevel,
        unknownInLevel,
        testedInLevel,
        totalInLevel,
        progressPercent: Math.floor((learnedInLevel / totalInLevel) * 100) || 0,
        charsToLearn: Math.max(0, totalInLevel - learnedInLevel),
        totalLearningTime: user.totalLearningTime || 0,
        levelLearningTime: learningTime,
        levelTestScore: testScore,
        levelTotalTestScore: totalTestScore
      },
      dailyStats,
      totalStats,
      stats: user.stats
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching progress'
    });
  }
};

// Get users by ID (admin)
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const progress = await LearningRecord.getUserStats(user._id);

    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar,
        level: user.level,
        unlockedLevels: user.unlockedLevels,
        learnedChars: user.learnedChars,
        totalLearned: user.totalLearned,
        stats: progress,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt
      }
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user'
    });
  }
};

// Get all users (admin)
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.search) {
      query.$or = [
        { username: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { nickname: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
};

// Update user (admin)
exports.updateUser = async (req, res) => {
  try {
    const { nickname, level, unlockedLevels, isAdmin } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (nickname !== undefined) user.nickname = nickname;
    if (level !== undefined) user.level = level;
    if (unlockedLevels !== undefined) user.unlockedLevels = unlockedLevels;
    if (isAdmin !== undefined) user.isAdmin = isAdmin;

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar,
        level: user.level,
        unlockedLevels: user.unlockedLevels,
        learnedChars: user.learnedChars,
        totalLearned: user.totalLearned,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user'
    });
  }
};

// Delete user (admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Cannot delete yourself
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    // Delete user's learning records and daily stats
    await LearningRecord.deleteMany({ userId: user._id });
    await DailyStats.deleteMany({ userId: user._id });

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user'
    });
  }
};

// Reset user data
exports.resetUserData = async (req, res) => {
  try {
    const userId = req.user.id;

    // Delete all learning records
    await LearningRecord.deleteMany({ userId });

    // Delete all daily stats
    await DailyStats.deleteMany({ userId });

    // Delete all test records
    await TestRecord.deleteMany({ userId });

    // Reset user data
    const user = await User.findById(userId);

    // Convert Map to Object if it's still a Map
    if (user.levelTestScores instanceof Map) {
      user.levelTestScores = {};
    }

    user.level = 1;
    user.unlockedLevels = [1];
    user.learnedChars = [];
    user.totalLearned = 0;
    user.lastLearnedChar = '';
    user.lastLearnedIndex = 0;
    user.levelTestScores = {};
    user.levelTotalTestScore = {};
    user.levelLearningTime = {};
    user.totalLearningTime = 0;
    user.testScore = 0;
    user.testAttempts = 0;
    user.stats = {
      known: 0,
      unknown: 0,
      tested: 0
    };

    await user.save();

    res.json({
      success: true,
      message: 'User data reset successfully'
    });
  } catch (error) {
    console.error('Reset user data error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting user data'
    });
  }
};

// Get test statistics for a level
exports.getTestStats = async (req, res) => {
  try {
    const level = parseInt(req.query.level);
    console.log('getTestStats - level from query:', level);

    if (!level) {
      return res.status(400).json({
        success: false,
        message: 'Level is required'
      });
    }

    // Get all test records for this level - use lean() to avoid triggering model hooks
    const testRecords = await TestRecord.find({
      userId: req.user.id,
      level: level
    }).lean();

    console.log('getTestStats - testRecords count:', testRecords.length);

    if (testRecords.length === 0) {
      return res.json({
        success: true,
        correctCount: 0,
        totalCount: 0,
        accuracyPercent: 0
      });
    }

    // Calculate total correct answers and total questions
    let totalCorrect = 0;
    let totalQuestions = 0;

    testRecords.forEach(record => {
      totalCorrect += record.correctAnswers || 0;
      totalQuestions += record.totalQuestions || 0;
    });

    const accuracyPercent = totalQuestions > 0 ? Math.floor((totalCorrect / totalQuestions) * 100) : 0;

    console.log('getTestStats - totalCorrect:', totalCorrect, 'totalQuestions:', totalQuestions, 'accuracyPercent:', accuracyPercent);

    res.json({
      success: true,
      correctCount: totalCorrect,
      totalCount: totalQuestions,
      accuracyPercent
    });
  } catch (error) {
    console.error('Get test stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching test stats'
    });
  }
};
