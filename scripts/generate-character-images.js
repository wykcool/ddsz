const mongoose = require('mongoose');
const Character = require('../src/models/Character');
const jimengService = require('../src/services/jimeng');
const DB_URI = 'mongodb://localhost:27017/literacy-app';

const characters = [
  { id: '699e4359cdab576d969b657a', char: '一', meaning: '最小的正整数' },
  { id: '699e4359cdab576d969b657f', char: '的', meaning: '用在词尾，表示所属关系' },
  { id: '699e4359cdab576d969b6583', char: '是', meaning: '表示解释或判断' },
  { id: '699e4359cdab576d969b6586', char: '在', meaning: '存在；表示动作正在进行' },
  { id: '699e4359cdab576d969b6589', char: '不', meaning: '表示否定' },
  { id: '699e4359cdab576d969b658c', char: '了', meaning: '表示动作已经完成' },
  { id: '699e4359cdab576d969b658f', char: '和', meaning: '跟，同；连接并列的词' },
  { id: '699e4359cdab576d969b6592', char: '有', meaning: '表示所属；存在' },
  { id: '699e4359cdab576d969b6595', char: '人', meaning: '能制造工具并使用工具的高等动物' },
  { id: '699e4359cdab576d969b6598', char: '这', meaning: '指代离说话人比较近的人或事物' }
];

async function generateImages() {
  try {
    console.log('连接到 MongoDB...');
    await mongoose.connect(DB_URI);
    console.log('✓ 已连接\n');

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < characters.length; i++) {
      const { id, char, meaning } = characters[i];
      console.log(`\n[${i + 1}/${characters.length}] 生成 "${char}" 的图片...`);

      const result = await jimengService.generateCharacterImage(char, meaning);

      if (result.success) {
        // Jimeng returns image URLs
        if (result.images && result.images.length > 0) {
          const imageUrl = result.images[0];

          // Update character in database
          await Character.findByIdAndUpdate(id, { imageUrl });
          console.log(`  ✓ 图片生成成功: ${imageUrl}`);
          successCount++;
        } else {
          console.log(`  ✗ 未返回图片数据`);
          console.log('  响应:', JSON.stringify(result.data, null, 2));
          failCount++;
        }
      } else {
        console.log(`  ✗ 生成失败: ${result.error}`);
        failCount++;
      }

      // Wait a bit between requests to avoid rate limiting
      if (i < characters.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('生成完成！');
    console.log(`成功: ${successCount} 个`);
    console.log(`失败: ${failCount} 个`);
    console.log('='.repeat(50));

    await mongoose.disconnect();
  } catch (error) {
    console.error('错误:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

generateImages();
