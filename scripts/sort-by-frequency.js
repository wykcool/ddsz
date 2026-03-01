const mongoose = require('mongoose');

// MongoDB 连接
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/literacy-app';

// Character 模型定义
const characterSchema = new mongoose.Schema({
  char: String,
  pinyin: String,
  level: Number,
  frequency: Number
}, { collection: 'characters', strict: false });

const Character = mongoose.model('Character', characterSchema);

async function sortByFrequency() {
  try {
    console.log('==========================================');
    console.log('    按常用程度重新排序');
    console.log('==========================================\n');

    // 连接到 MongoDB
    console.log('连接数据库...');
    await mongoose.connect(MONGODB_URI);
    console.log('✓ 数据库连接成功\n');

    // 获取所有字符，按频率从高到低排序
    console.log('获取所有字符并按频率排序...');
    const allChars = await Character.find({}).sort({ frequency: -1 }).lean();
    console.log('✓ 获取到', allChars.length, '个字符\n');

    // 统计频率分布
    const freqStats = {};
    allChars.forEach(char => {
      const freq = char.frequency || 0;
      if (!freqStats[freq]) {
        freqStats[freq] = 0;
      }
      freqStats[freq]++;
    });

    console.log('当前频率分布:');
    Object.keys(freqStats).sort((a, b) => b - a).forEach(freq => {
      console.log(`  频率 ${freq}: ${freqStats[freq]} 个字符`);
    });
    console.log('');

    // 按频率重新分配级别（频率高的在前面的级别）
    const charsPerLevel = 100;
    const updates = [];

    for (let i = 0; i < allChars.length; i++) {
      const char = allChars[i];
      // 每级100个，从1开始
      const newLevel = Math.floor(i / charsPerLevel) + 1;

      if (char.level !== newLevel) {
        updates.push({
          _id: char._id,
          char: char.char,
          oldLevel: char.level,
          oldFrequency: char.frequency,
          newLevel: newLevel
        });
      }
    }

    console.log('需要更新', updates.length, '个字符\n');

    // 显示前10个字符示例
    console.log('频率最高的10个字符（第1级）:');
    allChars.slice(0, 10).forEach((char, idx) => {
      console.log(`  ${idx + 1}. ${char.char} - 频率: ${char.frequency} - 拼音: ${char.pinyin}`);
    });
    console.log('');

    // 批量更新
    const batchSize = 100;
    let updatedCount = 0;

    for (let i = 0; i < updates.length; i += batchSize) {
      const batch = updates.slice(i, i + batchSize);

      // 创建批量更新操作
      const bulkOps = batch.map(u => ({
        updateOne: {
          filter: { _id: u._id },
          update: { $set: { level: u.newLevel } }
        }
      }));

      await Character.bulkWrite(bulkOps, { ordered: false });
      updatedCount += batch.length;

      // 显示进度
      const progress = Math.min(100, Math.round((i + batch.length) / updates.length * 100));
      process.stdout.write(`\r进度: ${progress}% (${updatedCount}/${updates.length})`);
    }

    console.log('\n');
    console.log('✓ 排序调整完成！共更新', updatedCount, '个字符\n');

    // 显示新的级别分布
    const levels = {};
    for (let i = 1; i <= 30; i++) {
      levels[i] = await Character.countDocuments({ level: i });
    }

    console.log('==========================================');
    console.log('    调整后的级别分布');
    console.log('==========================================');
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
    console.error('\n✗ 排序失败:', error.message);
    console.error(error.stack);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// 运行排序
sortByFrequency();
