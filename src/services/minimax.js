const axios = require('axios');

class MiniMaxService {
  constructor() {
    this.apiKey = 'sk-api-33vODCJaFf8yXAtcLDbWstucjVNnd1CwcG6uL6BU6sVN7oJ_So8w6t_uT9T9S5ZqW5izjxImIJIWLK6zfrKnYdYf-FH6A2x2yg7BfjTqwZsVYnYFZhqXitk';
    this.apiHost = 'https://api.minimaxi.chat';
  }

  /**
   * Generate image from text prompt
   * @param {string} prompt - Image description
   * @param {object} options - Additional options
   * @returns {Promise<object>} Generated image data
   */
  async generateImage(prompt, options = {}) {
    try {
      const {
        aspectRatio = '1:1',
        responseFormat = 'url',
        n = 1,
        model = 'image-01'
      } = options;

      const response = await axios.post(
        `${this.apiHost}/v1/image_generation`,
        {
          model: model,
          prompt: prompt,
          aspect_ratio: aspectRatio,
          response_format: responseFormat,
          n: n,
          prompt_optimizer: true
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        images: response.data?.data?.image_urls || [],
        data: response.data
      };
    } catch (error) {
      console.error('MiniMax image generation error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  }

  /**
   * Generate image specifically for a Chinese character
   * @param {string} char - The Chinese character
   * @param {string} meaning - Character meaning for better prompts
   * @param {object} options - Additional options
   * @returns {Promise<object>} Generated image data
   */
  async generateCharacterImage(char, meaning, options = {}) {
    // Create a prompt for cartoon-style, simple stroke illustration suitable for children
    const prompt = `A cute cartoon-style illustration of the Chinese character "${char}", written in a simple, playful font with clean strokes. Child-friendly design with soft pastel colors and a white background. The character is prominently displayed, surrounded by simple decorative elements related to "${meaning}". Flat illustration style, minimal details, appealing to children, vector art aesthetic. Bright but gentle colors, rounded shapes, friendly appearance.`;

    return await this.generateImage(prompt, options);
  }
}

module.exports = new MiniMaxService();
