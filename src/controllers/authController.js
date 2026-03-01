const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

// Register
exports.register = async (req, res) => {
  try {
    const { username, email, password, nickname } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email ? 'Email already registered' : 'Username already taken'
      });
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password,
      nickname: nickname || username
    });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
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
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user'
    });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLoginAt = Date.now();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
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
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in'
    });
  }
};

// Get current user
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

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
        lastLearnedChar: user.lastLearnedChar || '',
        lastLearnedIndex: user.lastLearnedIndex || 0,
        testScore: user.testScore || 0,
        testAttempts: user.testAttempts || 0,
        levelTestScores: user.levelTestScores || {},
        levelTotalTestScore: user.levelTotalTestScore || {},
        totalLearningTime: user.totalLearningTime || 0,
        stats: user.stats,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user data'
    });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { nickname, avatar } = req.body;

    const user = await User.findById(req.user.id);

    if (nickname !== undefined) user.nickname = nickname;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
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
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password'
    });
  }
};

// Upload avatar
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Check file type
    if (!req.file.mimetype.startsWith('image/')) {
      return res.status(400).json({
        success: false,
        message: 'Only image files are allowed (JPG, PNG, GIF)'
      });
    }

    // Check file size (max 5MB)
    if (req.file.size > 5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: 'File size cannot exceed 5MB'
      });
    }

    const user = await User.findById(req.user.id);

    // If user already has avatar, delete old avatar file
    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const fs = require('fs');
      const oldAvatarPath = '.' + user.avatar;
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }

    // Generate unique filename
    const ext = req.file.mimetype.split('/')[1] || 'jpg';
    const filename = `${req.user.id}_${Date.now()}.${ext}`;
    const uploadDir = 'uploads/avatars/';

    // Ensure upload directory exists
    if (!require('fs').existsSync(uploadDir)) {
      require('fs').mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = uploadDir + filename;

    // Save file
    require('fs').writeFileSync(filePath, req.file.buffer);

    // Update user avatar
    user.avatar = `/uploads/avatars/${filename}`;
    await user.save();

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      avatar: user.avatar
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading avatar: ' + (error.message || 'Unknown error')
    });
  }
};
