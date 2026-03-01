const express = require('express');
const router = express.Router();
const Character = require('../models/Character');
const User = require('../models/User');
const LearningRecord = require('../models/LearningRecord');
const DailyStats = require('../models/DailyStats');
const TTSConfig = require('../models/TTSConfig');
const { protect, adminOnly } = require('../middleware/auth');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const XLSX = require('xlsx');

// Configure file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: process.env.MAX_FILE_SIZE || 5242880 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.csv', '.xlsx', '.xls'];
    const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV and Excel files are allowed.'), false);
    }
  }
});

// Get dashboard stats
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCharacters = await Character.countDocuments();
    const totalLearningRecords = await LearningRecord.countDocuments();
    const activeUsersToday = await DailyStats.countDocuments({
      date: {
        $gte: new Date().setHours(0, 0, 0, 0)
      }
    });

    // Get level distribution
    const levelDistribution = await User.aggregate([
      {
        $group: {
          _id: '$level',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get recent activity
    const recentActivity = await LearningRecord.find()
      .populate('userId', 'username nickname')
      .sort({ lastTestedAt: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalCharacters,
        totalLearningRecords,
        activeUsersToday,
        levelDistribution,
        recentActivity
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats'
    });
  }
});

// Import characters from CSV/Excel
router.post('/characters/import', protect, adminOnly, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    let characters = [];
    const ext = req.file.originalname.toLowerCase().slice(req.file.originalname.lastIndexOf('.'));

    if (ext === '.csv') {
      // Parse CSV
      const csvData = req.file.buffer.toString('utf-8');
      characters = await new Promise((resolve, reject) => {
        const results = [];
        const stream = require('stream');
        const bufferStream = new stream.PassThrough();
        bufferStream.end(csvData);

        bufferStream
          .pipe(csv())
          .on('data', (data) => results.push(data))
          .on('end', () => resolve(results))
          .on('error', reject);
      });
    } else if (ext === '.xlsx' || ext === '.xls') {
      // Parse Excel
      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      characters = XLSX.utils.sheet_to_json(worksheet);
    }

    if (characters.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No data found in file'
      });
    }

    // Process characters
    const results = {
      created: 0,
      updated: 0,
      failed: 0,
      errors: []
    };

    for (const charData of characters) {
      try {
        // Map CSV/Excel columns to schema
        const mapped = {
          char: charData.char || charData['字'] || charData['汉字'],
          pinyin: charData.pinyin || charData['拼音'] || '',
          meaning: charData.meaning || charData['意思'] || charData['释义'] || '',
          words: parseArrayField(charData.words || charData['词组']),
          examples: parseArrayField(charData.examples || charData['例句']),
          level: parseInt(charData.level || charData['级别'] || charData['等级'] || 1),
          radical: charData.radical || charData['部首'] || '',
          strokes: parseInt(charData.strokes || charData['笔画'] || 0)
        };

        if (!mapped.char) {
          results.failed++;
          results.errors.push({ error: 'Missing character field', data: charData });
          continue;
        }

        const existing = await Character.findOne({ char: mapped.char });
        if (existing) {
          Object.assign(existing, mapped);
          await existing.save();
          results.updated++;
        } else {
          await Character.create(mapped);
          results.created++;
        }
      } catch (error) {
        results.failed++;
        results.errors.push({ error: error.message, data: charData });
      }
    }

    res.json({
      success: true,
      message: 'Import completed',
      results
    });
  } catch (error) {
    console.error('Import characters error:', error);
    res.status(500).json({
      success: false,
      message: 'Error importing characters'
    });
  }
});

// Export characters to CSV
router.get('/characters/export', protect, adminOnly, async (req, res) => {
  try {
    const { level } = req.query;
    const query = level ? { level: parseInt(level) } : {};

    const characters = await Character.find(query).sort({ level: 1, frequency: -1 });

    // Convert to CSV
    const csv = characters.map(c => ({
      char: c.char,
      pinyin: c.pinyin,
      meaning: c.meaning,
      words: c.words.join(', '),
      examples: c.examples.join(' | '),
      level: c.level,
      radical: c.radical,
      strokes: c.strokes,
      frequency: c.frequency
    }));

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="characters.csv"');
    res.send(convertToCSV(csv));
  } catch (error) {
    console.error('Export characters error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting characters'
    });
  }
});

// Helper function to convert array field
function parseArrayField(field) {
  if (!field) return [];
  if (Array.isArray(field)) return field;
  return field.toString().split(/[，,；;|]/).filter(s => s.trim());
}

// Helper function to convert to CSV
function convertToCSV(data) {
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => {
      const value = row[header];
      return value && typeof value === 'string' && value.includes(',')
        ? `"${value.replace(/"/g, '""')}"`
        : value || '';
    }).join(','))
  ].join('\n');
  return csvContent;
}

module.exports = router;
