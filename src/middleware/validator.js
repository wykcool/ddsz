const Joi = require('joi');

// Register validation
exports.registerValidation = (req, res, next) => {
  const schema = Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(20)
      .required()
      .messages({
        'string.alphanum': 'Username must only contain alphanumeric characters',
        'string.min': 'Username must be at least 3 characters',
        'string.max': 'Username cannot exceed 20 characters',
        'any.required': 'Username is required'
      }),
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(6)
      .required()
      .messages({
        'string.min': 'Password must be at least 6 characters',
        'any.required': 'Password is required'
      }),
    nickname: Joi.string().max(30).allow('')
  });

  const { error } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  next();
};

// Login validation
exports.loginValidation = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  });

  const { error } = schema.validate(req.body);

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  next();
};

// Character validation
exports.characterValidation = (req, res, next) => {
  const schema = Joi.object({
    char: Joi.string()
      .length(1)
      .required()
      .messages({
        'string.length': 'Character must be exactly 1 character',
        'any.required': 'Character is required'
      }),
    pinyin: Joi.string().required(),
    meaning: Joi.string().required(),
    words: Joi.array().items(Joi.string()).max(10),
    examples: Joi.array().items(Joi.string()).max(5),
    level: Joi.number().min(1).max(30).required()
  });

  const { error } = schema.validate(req.body);

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  next();
};

// Learning record validation
exports.learningRecordValidation = (req, res, next) => {
  const schema = Joi.object({
    charId: Joi.string().required(),
    status: Joi.string()
      .valid('known', 'unknown', 'learned')
      .required()
  });

  const { error } = schema.validate(req.body);

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  next();
};

// TTS config validation
exports.ttsConfigValidation = (req, res, next) => {
  console.log('=== TTS Config Validation ===');
  console.log('Request body:', JSON.stringify(req.body, null, 2));

  const schema = Joi.object({
    id: Joi.string().allow('', null),  // Allow id for updates
    provider: Joi.string().valid('baidu', 'ali', 'tencent', 'cosyvoice').required(),
    config: Joi.object({
      baidu: Joi.object({
        appId: Joi.string().allow(''),
        apiKey: Joi.string().allow(''),
        secretKey: Joi.string().allow('')
      }).allow(null),
      ali: Joi.object({
        accessKeyId: Joi.string().allow(''),
        accessKeySecret: Joi.string().allow('')
      }).allow(null),
      tencent: Joi.object({
        secretId: Joi.string().allow(''),
        secretKey: Joi.string().allow('')
      }).allow(null),
      cosyvoice: Joi.object({
        voiceId: Joi.string().allow(''),
        emotion: Joi.string().allow(''),
        localModelPath: Joi.string().allow(''),
        localDeployment: Joi.boolean(),
        webPort: Joi.number().port().allow(null),
        useGPU: Joi.boolean()
      }).allow(null)
    }).allow({}),  // Allow empty config object
    voiceType: Joi.string().valid('male', 'female').allow('', null),
    speed: Joi.number().min(0).max(15).allow(null),
    pitch: Joi.number().min(0).max(15).allow(null),
    volume: Joi.number().min(0).max(15).allow(null),
    isActive: Joi.boolean().allow(true, false),
    hasCredentials: Joi.boolean().allow(true, false)  // Allow hasCredentials field from frontend
  });

  const { error, value } = schema.validate(req.body);

  if (error) {
    console.log('Validation failed:', error.details.map(d => d.message));
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  console.log('Validation passed');
  next();
};
