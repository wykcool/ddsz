const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// MongoDB 连接
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/literacy-app';

// Character 模型定义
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
    default: []
  },
  examples: {
    type: [String],
    default: []
  },
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 30
  },
  frequency: {
    type: Number,
    default: 0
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

const Character = mongoose.model('Character', characterSchema);

async function importData() {
  try {
    console.log('==========================================');
    console.log('    导入汉字数据');
    console.log('==========================================\n');

    // 连接到 MongoDB
    console.log('连接数据库...');
    await mongoose.connect(MONGODB_URI);
    console.log('✓ 数据库连接成功\n');

    // 读取 JSON 文件
    const jsonPath = path.join(__dirname, '../data/import_template.json');
    console.log('读取数据文件:', jsonPath);
    const rawData = fs.readFileSync(jsonPath, 'utf8');
    const data = JSON.parse(rawData);
    console.log('✓ 数据文件读取成功，共', data.length, '条记录\n');

    // 清空现有数据
    console.log('清空现有数据...');
    const deleteResult = await Character.deleteMany({});
    console.log('✓ 已删除', deleteResult.deletedCount, '条记录\n');

    // 批量插入新数据
    console.log('导入新数据...');
    const batchSize = 100;
    let totalImported = 0;
    let skipped = 0;

    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);

      try {
        // 批量插入（忽略重复项）
        const result = await Character.insertMany(batch, { ordered: false });
        totalImported += result.length;
      } catch (error) {
        // 跳过重复项
        if (error.code === 11000 || error.writeErrors) {
          const insertedCount = error.result ? error.result.insertedCount : (error.insertedDocs ? error.insertedDocs.length : 0);
          totalImported += insertedCount;
          skipped += (batch.length - insertedCount);
        } else {
          throw error;
        }
      }

      // 显示进度
      const progress = Math.min(100, Math.round((i + batch.length) / data.length * 100));
      process.stdout.write(`\r进度: ${progress}% (${totalImported}/${data.length})`);
    }

    console.log('\n');
    console.log('✓ 数据导入成功！');
    console.log('  导入:', totalImported, '条记录');
    if (skipped > 0) {
      console.log('  跳过:', skipped, '条重复记录');
    }
    console.log('');

    // 显示统计信息
    const totalCount = await Character.countDocuments();
    const levels = {};
    for (let i = 1; i <= 30; i++) {
      levels[i] = await Character.countDocuments({ level: i });
    }

    console.log('==========================================');
    console.log('    导入完成统计');
    console.log('==========================================');
    console.log('总记录数:', totalCount);
    console.log('\n各级别分布:');
    for (const [level, count] of Object.entries(levels)) {
      if (count > 0) {
        console.log(`  级别 ${level}: ${count} 条`);
      }
    }
    console.log('');

    // 关闭数据库连接
    await mongoose.disconnect();
    console.log('✓ 数据库连接已关闭');
    console.log('==========================================');

  } catch (error) {
    console.error('\n✗ 导入失败:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// 运行导入
importData();
