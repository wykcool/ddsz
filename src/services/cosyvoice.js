const axios = require('axios');

class CosyVoiceService {
  constructor() {
    this.webPort = 7860;
    this.timeout = 60000; // 60 seconds timeout
  }

  /**
   * Speak text using CosyVoice local deployment
   * @param {string} text - Text to synthesize
   * @param {object} options - TTS options
   * @returns {Promise<object>} Generated audio
   */
  async speak(text, options = {}) {
    try {
      const {
        voiceId = 'default',
        emotion = 'default',
        speed = 1.0
      } = options;

      // Request payload
      const payload = {
        text: text,
        voice_id: voiceId,
        emotion: emotion,
        speed: speed
      };

      const response = await axios.post(
        `http://localhost:${this.webPort}/v1/tts`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: this.timeout
        }
      );

      if (response.data && response.data.success) {
        return {
          success: true,
          type: 'url',
          audioUrl: response.data.audio_url,
          data: response.data
        };
      } else if (response.data && response.data.audio_url) {
        // Alternative response format
        return {
          success: true,
          type: 'url',
          audioUrl: response.data.audio_url,
          data: response.data
        };
      }

      return {
        success: false,
        error: 'CosyVoice 服务未响应，请确保本地服务已启动'
      };
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        console.error('CosyVoice connection refused:', error.message);
        return {
          success: false,
          error: 'CosyVoice 本地服务未运行。请先运行部署脚本启动服务。',
          serviceNotRunning: true
        };
      }
      console.error('CosyVoice TTS error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Check if CosyVoice service is running
   * @returns {Promise<boolean>} Service status
   */
  async checkServiceStatus() {
    try {
      const response = await axios.get(
        `http://localhost:${this.webPort}/health`,
        { timeout: 5000 }
      );

      return {
        success: true,
        isRunning: response.data?.status === 'ok' || false
      };
    } catch (error) {
      // Assume service is not running if connection fails
      return {
        success: true,
        isRunning: false
      };
    }
  }

  /**
   * Get available voices from CosyVoice
   * @returns {Promise<object>} Voice list
   */
  async getVoices() {
    try {
      const response = await axios.get(
        `http://localhost:${this.webPort}/v1/voices`,
        { timeout: 5000 }
      );

      return {
        success: true,
        voices: response.data?.voices || []
      };
    } catch (error) {
      console.error('Get CosyVoice voices error:', error.message);
      return {
        success: false,
        error: error.message,
        voices: []
      };
    }
  }
}

module.exports = new CosyVoiceService();
