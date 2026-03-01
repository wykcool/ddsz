const mongoose = require('mongoose');
require('dotenv').config();

const Character = require('../src/models/Character');

// MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/literacy-app';

async function listCharacters() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get all characters
    const characters = await Character.find({}).sort({ level: 1, char: 1 });

    console.log(`\nTotal characters: ${characters.length}\n`);

    // Display characters grouped by level
    const levelGroups = {};
    characters.forEach(char => {
      if (!levelGroups[char.level]) {
        levelGroups[char.level] = [];
      }
      levelGroups[char.level].push(char);
    });

    // Display by level
    const levels = Object.keys(levelGroups).sort((a, b) => parseInt(a) - parseInt(b));
    levels.forEach(level => {
      const chars = levelGroups[level];
      console.log(`\n=== Level ${level} (${chars.length} characters) ===`);
      chars.forEach(char => {
        console.log(`  ${char.char} | ${char.pinyin} | 笔画:${char.strokes || '未知'} | ${char.meaning}`);
        if (char.words && char.words.length > 0) {
          console.log(`     组词: ${char.words.join(', ')}`);
        }
        if (char.examples && char.examples.length > 0) {
          char.examples.forEach(ex => {
            console.log(`     例句: ${ex}`);
          });
        }
      });
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
  }
}

listCharacters();
