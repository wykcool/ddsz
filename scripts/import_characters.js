/**
 * 批量导入第一级汉字
 * 从 import_template.json 导入字库到数据库
 */

const mongoose = require('mongoose');
const Character = require('../src/models/Character');
const path = require('path');
const fs = require('fs');

// 读取 JSON 文件
const jsonFilePath = path.join(__dirname, '../data/import_template.json');

console.log('开始导入第一级汉字...');
async function importCharacters() {
  try {
    // 读取 JSON 文件
    const jsonData = JSON.parse(fs.readFileSync(jsonFilePath, 'utf-8'));

    console.log(`读取到 ${jsonData.length} 个汉字数据`);

    // 验证数据格式
    let errors = [];

    for (let i = 0; i < jsonData.length; i++) {
      const charData = jsonData[i];

      // 必填字段验证
      if (!charData.char || charData.char.length === 0) {
        errors.push(`第 ${i+1} 行: 缺少 char 字段`);
      } else if (charData.char.length > 1) {
        errors.push(`第 ${i+1} 行: char 字段只能是单个汉字`);
      }

      if (!charData.pinyin || charData.pinyin.length === 0) {
        errors.push(`第 ${i+1} 行: 缺少 pinyin 字段`);
      }

      if (!charData.meaning || charData.meaning.length === 0) {
        errors.push(`第 ${i+1} 行: 缺少 meaning 字段`);
      }

      if (!charData.strokes || typeof charData.strokes !== 'number') {
        errors.push(`第 ${i+1} 行: strokes 字段必须是数字`);
      }

      if (!charData.level || charData.level !== 1) {
        errors.push(`第 ${i+1} 行: level 字段必须是 1`);
      }

      if (!charData.frequency || typeof charData.frequency !== 'number') {
        errors.push(`第 ${i+1} 行: frequency 字段必须是数字`);
      }

      if (!Array.isArray(charData.words) || charData.words.length === 0) {
        errors.push(`第 ${i+1} 行: words 字段必须是数组`);
      } else if (charData.words.length > 10) {
        errors.push(`第 ${i+1} 行: words 数组最多 10 个`);
      }

      if (!Array.isArray(charData.examples) || charData.examples.length === 0) {
        errors.push(`第 ${i+1} 行: examples 字段必须是数组`);
      } else if (charData.examples.length > 5) {
        errors.push(`第 ${i+1} 行: examples 数组最多 5 个`);
      }
    }

    if (errors.length > 0) {
      console.error('数据验证失败:', errors);
      return {
        success: false,
        errors
      };
    }

    // 连接数据库
    await mongoose.connect('mongodb://localhost:27017/literacy-app');
    console.log('数据库已连接');

    let createdCount = 0;
    let updatedCount = 0;
    let failedCount = 0;

    console.log('开始导入...');

    for (const charData of jsonData) {
      try {
        // 检查是否已存在
        const existing = await Character.findOne({ char: charData.char });

        if (existing) {
          // 更新现有记录
          Object.assign(existing, charData);
          await existing.save();
          updatedCount++;
          console.log(`更新: ${charData.char} (${existing.level} -> ${charData.level})`);
        } else {
          // 创建新记录
          await Character.create(charData);
          createdCount++;
          console.log(`创建: ${charData.char} (level ${charData.level})`);
        }
      } catch (error) {
        failedCount++;
        console.error(`失败: ${charData.char}`, error.message);
      }
    }

    // 断开数据库连接
    mongoose.disconnect();
    console.log('数据库连接已断开');

    console.log('导入完成!');
    console.log(`成功: ${createdCount}, 更新: ${updatedCount}, 失败: ${failedCount}`);

    return {
      success: true,
      message: `导入完成！创建: ${createdCount} 个新汉字，更新: ${updatedCount} 个，失败: ${failedCount} 个`
    };

  } catch (error) {
    console.error('导入过程出错:', error);
    return {
      success: false,
      message: error.message
    };
  }
}

// 执行导入
importCharacters().then(() => {
  console.log('导入脚本执行完毕');
  process.exit(0);
}).catch((error) => {
  console.error('脚本执行失败:', error);
  process.exit(1);
});
