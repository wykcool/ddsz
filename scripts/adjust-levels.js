const mongoose = require('mongoose');

// MongoDB 连接
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/literacy-app';

// Character 模型定义（简化版，只用于更新）
const characterSchema = new mongoose.Schema({
  char: String,
  level: Number
}, { collection: 'characters', strict: false });

const Character = mongoose.model('Character', characterSchema);

async function adjustLevels() {
  try {
    console.log('==========================================');
    console.log('    调整汉字级别');
    console.log('==========================================\n');

    // 连接到 MongoDB
    console.log('连接数据库...');
    await mongoose.connect(MONGODB_URI);
    console.log('✓ 数据库连接成功\n');

    // 获取所有字符，按创建时间排序（保持原始顺序）
    console.log('获取所有字符...');
    const allChars = await Character.find({}).sort({ _id: 1 }).lean();
    console.log('✓ 获取到', allChars.length, '个字符\n');

    // 计算新的级别分配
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
          newLevel: newLevel
        });
      }
    }

    console.log('需要更新', updates.length, '个字符\n');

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
    console.log('✓ 级别调整完成！共更新', updatedCount, '个字符\n');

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
    console.error('\n✗ 调整失败:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// 运行调整
adjustLevels();
