/**
 * 清除第一級字库
 * 警告：此操作会删除所有 level=1 的汉字！
 */

const mongoose = require('mongoose');
const Character = require('../src/models/Character');

console.log('⚠️  开始清除第一級字库...');

async function clearLevel1() {
  try {
    await mongoose.connect('mongodb://localhost:27017/literacy-app');
    console.log('数据库已连接');

    // 统计
    let deletedCount = 0;
    let totalFound = 0;

    // 查找并删除所有第一級汉字
    const level1Chars = await Character.find({ level: 1 });

    for (const character of level1Chars) {
      await character.deleteOne();
      deletedCount++;
      totalFound++;

      if (deletedCount % 100 === 0) {
        console.log(`已清除 ${deletedCount} 个汉字...`);
      }
    }

    await mongoose.disconnect();

    console.log('');
    console.log('✅ 清除完成！');
    console.log(`总共处理了 ${totalFound} 个汉字`);
    console.log(`成功删除: ${deletedCount} 个`);
    console.log('');
    console.log('🔄 现在可以执行导入脚本了...');
    console.log('执行命令: node scripts/import_characters.js');
  } catch (error) {
    console.error('❌ 清除失败:', error);
    process.exit(1);
  }
}

// 执行清除
clearLevel1();
