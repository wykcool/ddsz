const TTSConfig = require('../models/TTSConfig');
const ttsService = require('../services/ttsService');

// Update TTS config (admin)
exports.updateConfig = async (req, res) => {
  try {
    const { provider, config, voiceType, speed, pitch, volume, isActive, id } = req.body;

    console.log('=== Update TTS config ===');
    console.log('Provider:', provider);
    console.log('VoiceType:', voiceType);
    console.log('Speed:', speed);
    console.log('Pitch:', pitch);
    console.log('Volume:', volume);
    console.log('IsActive:', isActive);
    console.log('UserID:', req.user?.id);

    // Use findOneAndUpdate to update existing config
    const updateData = {
      $set: {
        provider: provider,
        ['config.' + provider]: {
          ...(config?.[provider] || {})
        },
        voiceType: voiceType,
        speed: speed,
        pitch: pitch,
        volume: volume,
        isActive: isActive
      }
    };

    console.log('Update data:', JSON.stringify(updateData, null, 2));

    let result;
    if (id) {
      // Update existing config by ID
      result = await TTSConfig.findByIdAndUpdate(id, updateData, { new: true });
      console.log('Updated existing config with ID:', id);
    } else {
      // Check if activating this config
      if (isActive) {
        // Deactivate all other configs first
        await TTSConfig.updateMany({ isActive: true }, { $set: { isActive: false } });
        console.log('Deactivated all other active configs');
      }

      // Create new config
      result = await TTSConfig.create({
        provider: provider || 'baidu',
        config: {
          ...(config || {}),
          baidu: config.baidu || {},
          ali: config.ali || {},
          tencent: config.tencent || {},
          cosyvoice: config.cosyvoice || {}
        },
        voiceType: voiceType || 'female',
        speed: speed || 5,
        pitch: pitch || 5,
        volume: volume || 5,
        isActive: isActive || false
      });
      console.log('Created new config with ID:', result._id);
    }

    if (!result) {
      console.error('Failed to save config');
      return res.status(500).json({
        success: false,
        message: 'Failed to save TTS config'
      });
    }

    console.log('Config saved, ID:', result._id);

    // Check if credentials exist
    const hasCredentials = !!(
      result.config.baidu?.apiKey || result.config.baidu?.secretKey ||
      result.config.ali?.accessKeyId || result.config.ali?.accessKeySecret ||
      result.config.tencent?.secretId || result.config.tencent?.secretKey
    );

    console.log('Has credentials:', hasCredentials);

    // Mask sensitive data
    const maskSecret = (value) => {
      if (!value || value.length === 0) return '';
      if (value.length <= 4) return '****';
      return value.substring(0, 2) + '****' + value.substring(value.length - 2);
    };

    const safeConfig = {
      id: result._id,
      provider: result.provider,
      config: {
        baidu: {
          appId: result.config.baidu?.appId || '',
          apiKey: result.config.baidu?.apiKey ? maskSecret(result.config.baidu.apiKey) : '',
          secretKey: result.config.baidu?.secretKey ? maskSecret(result.config.baidu.secretKey) : ''
        },
        ali: {
          accessKeyId: result.config.ali?.accessKeyId ? maskSecret(result.config.ali.accessKeyId) : '',
          accessKeySecret: result.config.ali?.accessKeySecret ? maskSecret(result.config.ali.accessKeySecret) : ''
        },
        tencent: {
          secretId: result.config.tencent?.secretId ? maskSecret(result.config.tencent.secretId) : '',
          secretKey: result.config.tencent?.secretKey ? maskSecret(result.config.tencent.secretKey) : ''
        },
        cosyvoice: {
          voiceId: result.config.cosyvoice?.voiceId || '',
          emotion: result.config.cosyvoice?.emotion || 'default',
          localModelPath: result.config.cosyvoice?.localModelPath || '',
          localDeployment: result.config.cosyvoice?.localDeployment || false,
          webPort: result.config.cosyvoice?.webPort || 7860,
          useGPU: result.config.cosyvoice?.useGPU || false
        }
      },
      voiceType: result.voiceType,
      speed: result.speed,
      pitch: result.pitch,
      volume: result.volume,
      isActive: result.isActive,
      hasCredentials: hasCredentials
    };

    console.log('Returning config to client');

    res.json({
      success: true,
      message: 'TTS config updated successfully',
      config: safeConfig
    });
  } catch (error) {
    console.error('=== Update TTS config error ===');
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating TTS config: ' + (error.message || 'Unknown error')
    });
  }
};

// Get TTS config (admin)
exports.getConfig = async (req, res) => {
  try {
    const config = await TTSConfig.getActive();

    if (!config) {
      return res.json({
        success: true,
        config: null
      });
    }

    // Return config without sensitive data
    const safeConfig = {
      id: config._id,
      provider: config.provider,
      config: {
        cosyvoice: {
          voiceId: config.config.cosyvoice?.voiceId || '',
          emotion: config.config.cosyvoice?.emotion || 'default',
          localModelPath: config.config.cosyvoice?.localModelPath || '',
          localDeployment: config.config.cosyvoice?.localDeployment || false,
          webPort: config.config.cosyvoice?.webPort || 7860,
          useGPU: config.config.cosyvoice?.useGPU || false
        }
      },
      voiceType: config.voiceType,
      speed: config.speed,
      pitch: config.pitch,
      volume: config.volume,
      isActive: config.isActive
    };

    res.json({
      success: true,
      config: safeConfig
    });
  } catch (error) {
    console.error('Get TTS config error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching TTS config'
    });
  }
};

// Test TTS connection (admin)
exports.testConnection = async (req, res) => {
  try {
    console.log('=== Testing TTS connection ===');
    const result = await ttsService.testConnection();
    console.log('Test result:', result);
    res.json(result);
  } catch (error) {
    console.error('Test TTS connection error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'TTS test failed'
    });
  }
};

// TTS speak endpoint
exports.speak = async (req, res) => {
  try {
    const { text } = req.body;
    console.log('=== TTS speak ===');
    console.log('Text:', text);
    console.log('UserID:', req.user?.id);

    if (!text || text.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Text is required'
      });
    }

    const result = await ttsService.speak(text);
    console.log('TTS result type:', result.type);
    res.json(result);
  } catch (error) {
    console.error('TTS speak error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'TTS failed'
    });
  }
};
