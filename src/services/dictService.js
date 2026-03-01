const axios = require('axios');

class DictService {
  constructor() {
    this.baseURL = 'https://api.dict.cn';
  }

  // Get character details from Dict.cn
  async getCharacterDetails(char) {
    try {
      // Try Dict.cn API
      const response = await axios.get(`${this.baseURL}/api.php`, {
        params: { s: char }
      });

      if (response.data) {
        return this.parseDictResponse(response.data, char);
      }
    } catch (error) {
      console.error('Dict API error:', error.message);
    }

    // Fallback to minimal data
    return {
      char,
      pinyin: '',
      meaning: '未知含义',
      words: [],
      examples: [],
      radical: '',
      strokes: 0
    };
  }

  // Parse Dict.cn response
  parseDictResponse(data, char) {
    const result = {
      char,
      pinyin: '',
      meaning: '',
      words: [],
      examples: [],
      radical: '',
      strokes: 0
    };

    try {
      // Extract pinyin
      if (data.pinyin) {
        result.pinyin = data.pinyin;
      }

      // Extract meaning
      if (data.fy) {
        result.meaning = typeof data.fy === 'string' ? data.fy : data.fy.join('; ');
      }

      // Extract words/compounds
      if (data.word && Array.isArray(data.word)) {
        result.words = data.word.slice(0, 5).map(w => w.w || w);
      }

      // Extract examples
      if (data.sent && Array.isArray(data.sent)) {
        result.examples = data.sent.slice(0, 2).map(s => {
          return s.en || s.d || s;
        });
      }

      // Extract radical
      if (data.radical) {
        result.radical = data.radical;
      }

      // Extract strokes
      if (data.strokes) {
        result.strokes = parseInt(data.strokes) || 0;
      }
    } catch (error) {
      console.error('Parse error:', error.message);
    }

    return result;
  }

  // Batch fetch characters
  async batchFetchCharacters(chars) {
    const results = [];

    for (const char of chars) {
      try {
        const details = await this.getCharacterDetails(char);
        results.push(details);

        // Add delay to avoid rate limiting
        await this.delay(200);
      } catch (error) {
        console.error(`Error fetching character ${char}:`, error.message);
        results.push({
          char,
          pinyin: '',
          meaning: '获取失败',
          words: [],
          examples: [],
          radical: '',
          strokes: 0
        });
      }
    }

    return results;
  }

  // Get 3000 most common characters
  getCommonCharacters(count = 3000) {
    // This is a simplified list of common Chinese characters
    // In production, you would fetch this from an actual API or database
    const commonChars = '的一是了不人在他有这个上们来到时大地为子中你说生国年着就那和要她出也得里后自以会家可下而过天去能对小多然于心学之都好看起发当没成只如事把还用第样道想作种开美总从无情己面最女但现前些所同日手又行意动方期它头经长儿回位分爱老因很给名法间斯知世什两次使身者被高已亲其进此话常与活正感';
    const extendedChars = '万明门光山景画花春秋夏冬风雨雷电云雪冰清早晚夜午前半后左右上下中外东西南北江河湖海树木林花草叶根果实种子鱼鸟虫兽牛羊猪狗鸡鸭鹅房屋楼桥路车船飞机火车汽车自行车手机电脑电视书报笔纸笔墨水橡皮尺子书包衣服鞋子帽子围巾手套眼镜手表项链戒指钱包信用卡银行卡身份证护照户口本毕业证学位证工作证驾驶证行驶证营业执照税务登记证组织机构代码证开户许可证生产许可证卫生许可证食品经营许可证药品经营许可证医疗器械经营许可证进出口许可证报关单提单装箱单发票收据合同协议章程规章制度管理办法实施细则操作规程作业指导书质量控制检验标准验收标准安全生产环境保护消防应急救援公共卫生疾病预防医疗保险养老保险失业保险工伤保险生育保险住房公积金个人所得税企业所得税增值税营业税消费税关税印花税城建税教育费附加地方教育费附加堤防维护费水利建设基金残疾人就业保障金工会经费职工教育经费广告费业务宣传费业务招待费差旅费会议费培训费咨询费审计费评估费法律服务费法律服务法律服务法律服务法律服务法律服务法律服务法律服务法律服务法律服务法律服务';

    const allChars = (commonChars + extendedChars).split('');
    // Remove duplicates and limit to count
    const uniqueChars = [...new Set(allChars)];
    return uniqueChars.slice(0, count);
  }

  // Helper function for delay
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Generate characters with levels
  async generateLevelData(totalChars = 3000, levels = 30) {
    const charsPerLevel = totalChars / levels;
    const characters = await this.batchFetchCharacters(this.getCommonCharacters(totalChars));

    const result = [];
    for (let i = 0; i < levels; i++) {
      const start = Math.floor(i * charsPerLevel);
      const end = Math.floor((i + 1) * charsPerLevel);
      const levelChars = characters.slice(start, end);

      levelChars.forEach((char, index) => {
        result.push({
          ...char,
          level: i + 1,
          frequency: totalChars - (i * charsPerLevel) - index
        });
      });
    }

    return result;
  }
}

module.exports = new DictService();
