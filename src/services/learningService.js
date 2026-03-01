const Character = require('../models/Character');
const LearningRecord = require('../models/LearningRecord');
const User = require('../models/User');
const DailyStats = require('../models/DailyStats');

// Check if a level is complete
const checkLevelComplete = async (userId, level) => {
  const levelChars = await Character.find({ level, isActive: true });
  // Check if all characters in this level have been tested (known, unknown, or learned)
  const testedRecords = await LearningRecord.find({
    userId,
    level
  });

  return testedRecords.length >= levelChars.length;
};

// Unlock next level
const unlockNextLevel = async (userId) => {
  const user = await User.findById(userId);

  console.log('Unlock next level - user.level:', user.level, 'user.lastLearnedIndex:', user.lastLearnedIndex);

  // Check if current level is complete (all characters learned)
  const levelChars = await Character.find({ level: user.level, isActive: true });
  const learnedRecords = await LearningRecord.find({
    userId,
    level: user.level,
    status: 'learned'
  });
  const allLearned = learnedRecords.length >= levelChars.length;

  if (!allLearned) {
    return {
      success: false,
      message: `请先完成第 ${user.level} 级的全部学习`
    };
  }

  // Check if total test score for current level is at least 100
  const levelKey = String(user.level);
  const totalTestScore = (user.levelTotalTestScore && user.levelTotalTestScore[levelKey]) || 0;

  console.log('Unlock next level - totalTestScore:', totalTestScore, 'required: 100');

  if (totalTestScore < 100) {
    return {
      success: false,
      message: `测试总分需达到100分才能进入下一级（当前：${totalTestScore}分）`
    };
  }

  // Check if max level reached
  if (user.level >= 30) {
    return {
      success: false,
      message: '您已完成所有级别！'
    };
  }

  // Unlock next level
  const nextLevel = user.level + 1;
  user.unlockLevel(nextLevel);
  user.level = nextLevel;
  // Reset learning position for new level
  user.lastLearnedChar = '';
  user.lastLearnedIndex = 0;
  // Reset test scores for new level
  const nextLevelKey = String(nextLevel);
  if (!user.levelTestScores) {
    user.levelTestScores = {};
  }
  if (!user.levelTotalTestScore) {
    user.levelTotalTestScore = {};
  }
  user.levelTestScores[nextLevelKey] = 0;
  user.levelTotalTestScore[nextLevelKey] = 0;

  console.log('Unlock next level - after reset, lastLearnedIndex:', user.lastLearnedIndex, 'new level:', user.level);
  console.log('Unlock next level - reset test scores for level', nextLevelKey);

  await user.save();

  console.log('Unlock next level - after save, user:', {
    level: user.level,
    lastLearnedIndex: user.lastLearnedIndex,
    unlockedLevels: user.unlockedLevels
  });

  // Update daily stats
  await DailyStats.updateStats(userId, {
    'stats.levelsCompleted': 1
  });

  return {
    success: true,
    message: `恭喜！第 ${nextLevel} 级已解锁`,
    currentLevel: user.level,
    unlockedLevels: user.unlockedLevels
  };
};

// Unlock next level only (without upgrading)
const unlockNextLevelOnly = async (userId, currentLevel) => {
  const user = await User.findById(userId);

  // Use provided currentLevel or fall back to user.level
  const level = currentLevel || user.level;

  console.log('Unlock next level only - user.level:', user.level, 'currentLevel:', level, 'unlockedLevels:', user.unlockedLevels);

  // Check if current level is complete (all characters learned)
  const levelChars = await Character.find({ level, isActive: true });
  const learnedRecords = await LearningRecord.find({
    userId,
    level,
    status: 'learned'
  });
  const allLearned = learnedRecords.length >= levelChars.length;

  if (!allLearned) {
    return {
      success: false,
      message: `请先完成第 ${level} 级的全部学习`
    };
  }

  // Check if total test score for current level is at least 100
  const levelKey = String(level);
  const totalTestScore = (user.levelTotalTestScore && user.levelTotalTestScore[levelKey]) || 0;

  console.log('Unlock next level only - totalTestScore:', totalTestScore, 'required: 100');

  if (totalTestScore < 100) {
    return {
      success: false,
      message: `测试总分需达到100分才能进入下一级（当前：${totalTestScore}分）`
    };
  }

  // Check if max level reached
  if (level >= 30) {
    return {
      success: false,
      message: '您已完成所有级别！'
    };
  }

  // Check if next level is already unlocked
  const nextLevel = level + 1;
  if (user.unlockedLevels && user.unlockedLevels.includes(nextLevel)) {
    return {
      success: true,
      message: `第 ${nextLevel} 级已解锁`,
      currentLevel: user.level,
      unlockedLevels: user.unlockedLevels
    };
  }

  // Unlock next level only (don't upgrade user.level)
  user.unlockLevel(nextLevel);

  // Don't reset learning position or test scores since user stays in current level

  await user.save();

  console.log('Unlock next level only - after save, user:', {
    level: user.level,
    unlockedLevels: user.unlockedLevels
  });

  return {
    success: true,
    message: `第 ${nextLevel} 级已解锁`,
    currentLevel: user.level,
    unlockedLevels: user.unlockedLevels
  };
};

// Get level statistics
const getLevelStats = async (userId, level) => {
  const levelChars = await Character.countDocuments({ level, isActive: true });
  const learned = await LearningRecord.countDocuments({
    userId,
    level,
    status: 'learned'
  });
  const known = await LearningRecord.countDocuments({
    userId,
    level,
    status: 'known'
  });
  const unknown = await LearningRecord.countDocuments({
    userId,
    level,
    status: 'unknown'
  });

  return {
    total: levelChars,
    learned,
    known,
    unknown,
    percent: Math.floor((learned / levelChars) * 100) || 0
  };
};

module.exports = {
  learningService: {
    checkLevelComplete,
    unlockNextLevel,
    unlockNextLevelOnly,
    getLevelStats
  }
};
