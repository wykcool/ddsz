require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Character = require('../src/models/Character');
const LearningRecord = require('../src/models/LearningRecord');
const DailyStats = require('../src/models/DailyStats');
const TTSConfig = require('../src/models/TTSConfig');
const dictService = require('../src/services/dictService');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/literacy-app', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB Connected');
  initializeDatabase();
}).catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

async function initializeDatabase() {
  try {
    console.log('Starting database initialization...\n');

    // 1. Create admin user
    console.log('1. Creating admin user...');
    const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL || 'admin@literacy.app' });
    if (!adminExists) {
      const admin = await User.create({
        username: process.env.ADMIN_USERNAME || 'admin',
        email: process.env.ADMIN_EMAIL || 'admin@literacy.app',
        password: process.env.ADMIN_PASSWORD || 'admin123',
        nickname: '管理员',
        isAdmin: true,
        level: 30,
        unlockedLevels: Array.from({ length: 30 }, (_, i) => i + 1),
        learnedChars: [],
        totalLearned: 0
      });
      console.log('   ✓ Admin user created:', admin.username);
    } else {
      console.log('   - Admin user already exists');
    }

    // 2. Initialize characters
    console.log('\n2. Initializing characters...');
    const charCount = await Character.countDocuments();

    if (charCount === 0) {
      console.log('   Fetching character data from dictionary...');
      const totalChars = 3000;
      const charsPerLevel = 100;

      // Get common characters
      const commonChars = dictService.getCommonCharacters(totalChars);

      console.log(`   Processing ${commonChars.length} characters...`);
      const characters = [];

      for (let i = 0; i < commonChars.length; i++) {
        const char = commonChars[i];
        const level = Math.floor(i / charsPerLevel) + 1;

        // Create character entry
        characters.push({
          char,
          pinyin: `${char}`,
          meaning: '待完善',
          words: [],
          examples: [],
          level,
          frequency: totalChars - i,
          isActive: true
        });

        // Process in batches
        if (characters.length >= 100) {
          await Character.insertMany(characters);
          console.log(`   ✓ Inserted ${characters.length} characters...`);
          characters.length = 0;
        }

        // Add delay to avoid rate limiting
        await dictService.delay(50);
      }

      // Insert remaining characters
      if (characters.length > 0) {
        await Character.insertMany(characters);
        console.log(`   ✓ Inserted ${characters.length} characters...`);
      }

      console.log('   ✓ Characters initialized successfully!');
    } else {
      console.log(`   - ${charCount} characters already exist`);
    }

    // 3. Initialize TTS config
    console.log('\n3. Initializing TTS config...');
    const ttsConfigExists = await TTSConfig.findOne();
    if (!ttsConfigExists) {
      await TTSConfig.create({
        provider: 'baidu',
        config: {
          baidu: {
            appId: '',
            apiKey: '',
            secretKey: ''
          },
          ali: {
            accessKeyId: '',
            accessKeySecret: ''
          },
          tencent: {
            secretId: '',
            secretKey: ''
          }
        },
        voiceType: 'female',
        speed: 5,
        pitch: 5,
        volume: 5,
        isActive: false
      });
      console.log('   ✓ TTS config created');
    } else {
      console.log('   - TTS config already exists');
    }

    // 4. Display summary
    console.log('\n' + '='.repeat(50));
    console.log('Database initialization complete!');
    console.log('='.repeat(50));

    const userCount = await User.countDocuments();
    const characterCount = await Character.countDocuments();

    console.log(`\nSummary:`);
    console.log(`  - Users: ${userCount}`);
    console.log(`  - Characters: ${characterCount}`);
    console.log(`  - Levels: 30`);

    console.log(`\nAdmin credentials:`);
    console.log(`  - Email: ${process.env.ADMIN_EMAIL || 'admin@literacy.app'}`);
    console.log(`  - Password: ${process.env.ADMIN_PASSWORD || 'admin123'}`);

    console.log('\nNext steps:');
    console.log('  1. Start the server: npm run dev');
    console.log('  2. Start the client: cd ../client && npm run dev');
    console.log('  3. Login as admin and configure TTS');
    console.log('  4. Import character data from CSV or fetch from API');

    process.exit(0);
  } catch (error) {
    console.error('\nInitialization error:', error);
    process.exit(1);
  }
}
