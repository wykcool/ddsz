const mongoose = require('mongoose');

const ttsConfigSchema = new mongoose.Schema({
  provider: {
    type: String,
    required: true,
    enum: ['baidu', 'ali', 'tencent', 'cosyvoice'],
    default: 'baidu'
  },
  config: {
    baidu: {
      appId: { type: String, default: '' },
      apiKey: { type: String, default: '' },
      secretKey: { type: String, default: '' }
    },
    ali: {
      accessKeyId: { type: String, default: '' },
      accessKeySecret: { type: String, default: '' }
    },
    tencent: {
      secretId: { type: String, default: '' },
      secretKey: { type: String, default: '' }
    },
    cosyvoice: {
      voiceId: { type: String, default: '' },
      emotion: { type: String, default: 'default' },
      localModelPath: { type: String, default: '' },
      localDeployment: { type: Boolean, default: false },
      webPort: { type: Number, default: 7860 },
      useGPU: { type: Boolean, default: false }
    }
  },
  voiceType: { type: String, default: 'female' },
  speed: { type: Number, default: 5, min: 0, max: 15 },
  pitch: { type: Number, default: 5, min: 0, max: 15 },
  volume: { type: Number, default: 5, min: 0, max: 15 },
  isActive: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index for faster queries
ttsConfigSchema.index({ provider: 1, isActive: 1 });

// Update timestamp on save
ttsConfigSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get active config
ttsConfigSchema.statics.getActive = async function() {
  return this.findOne({ isActive: true });
};

module.exports = mongoose.model('TTSConfig', ttsConfigSchema);
