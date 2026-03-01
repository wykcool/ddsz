const axios = require('axios');
const crypto = require('crypto-js');
const TTSConfig = require('../models/TTSConfig');
const cosyvoiceService = require('./cosyvoice');

class TTSService {
  constructor() {
    this.config = null;
  }

  async loadConfig() {
    this.config = await TTSConfig.getActive();
    return this.config;
  }

  async speak(text) {
    // Always reload config to get latest changes
    await this.loadConfig();

    if (!this.config || !this.config.isActive) {
      throw new Error('TTS service is not configured');
    }

    switch (this.config.provider) {
      case 'baidu':
        return this.baiduTTS(text);
      case 'ali':
        return this.aliTTS(text);
      case 'tencent':
        return this.tencentTTS(text);
      case 'cosyvoice':
        return this.cosyvoiceTTS(text);
      default:
        throw new Error('Unsupported TTS provider');
    }
  }

  // Baidu TTS
  async baiduTTS(text) {
    const { appId, apiKey, secretKey } = this.config.config.baidu;

    if (!appId || !apiKey || !secretKey) {
      throw new Error('Baidu TTS credentials not configured');
    }

    // Get access token
    const tokenRes = await axios.post(
      `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`
    );

    const accessToken = tokenRes.data.access_token;

    // TTS request - fetch actual audio data
    const ttsUrl = `https://tsn.baidu.com/text2audio?lan=zh&ctp=1&cuid=${appId}&tok=${accessToken}&vol=${this.config.volume}&per=${this.config.voiceType === 'female' ? 0 : 1}&spd=${this.config.speed}&pit=${this.config.pitch}&tex=${encodeURIComponent(text)}`;

    // Fetch audio data
    const audioRes = await axios({
      method: 'post',
      url: ttsUrl,
      responseType: 'arraybuffer'
    });

    return {
      type: 'audio',
      audio: audioRes.data.toString('base64'),
      text
    };
  }

  // Aliyun TTS
  async aliTTS(text) {
    const { accessKeyId, accessKeySecret } = this.config.config.ali;

    if (!accessKeyId || !accessKeySecret) {
      throw new Error('Aliyun TTS credentials not configured');
    }

    // For simplicity, returning placeholder URL
    // In production, implement proper Aliyun TTS API call with signature
    return {
      type: 'placeholder',
      message: 'Aliyun TTS requires additional implementation',
      text
    };
  }

  // Tencent TTS
  async ttsTTS(text) {
    const { secretId, secretKey } = this.config.config.tencent;

    if (!secretId || !secretKey) {
      throw new Error('Tencent TTS credentials not configured');
    }

    // For simplicity, returning placeholder URL
    // In production, implement proper Tencent TTS API call with signature
    return {
      type: 'placeholder',
      message: 'Tencent TTS requires additional implementation',
      text
    };
  }

  // Test TTS connection
  async testConnection() {
    try {
      await this.speak('测试');
      return { success: true, message: 'TTS connection successful' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  // CosyVoice TTS - Local deployment
  async cosyvoiceTTS(text) {
    try {
      const { voiceId, emotion, speed } = this.config.cosyvoice || {};
      const { localModelPath, localDeployment, webPort } = this.config.cosyvoice || {};

      // Check if using local deployment
      if (localDeployment) {
        console.log('Using local CosyVoice deployment');
        return await cosyvoiceService.speak(text, { voiceId, emotion, speed });
      } else if (localModelPath) {
        console.log('Using local CosyVoice model path:', localModelPath);
        // Local model implementation would go here
        // For now, fall back to web API
        return await cosyvoiceService.speak(text, { voiceId, emotion, speed });
      } else {
        // Use web API at default port
        console.log('Using CosyVoice web API at port:', webPort || 7860);
        return await cosyvoiceService.speak(text, { voiceId, emotion, speed });
      }
    } catch (error) {
      console.error('CosyVoice TTS error:', error.message);
      throw error;
    }
  }
}

module.exports = new TTSService();
