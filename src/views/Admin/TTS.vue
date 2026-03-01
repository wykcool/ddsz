<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Admin Header -->
    <header class="bg-primary-600 text-white shadow-lg relative">
      <router-link to="/admin" class="absolute left-4 top-4 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors z-10">
        ← 返回后台
      </router-link>
      <h1 class="text-2xl font-bold text-center py-4">TTS配置</h1>
    </header>

    <div class="container mx-auto px-4 py-8">
      <div v-if="isLoading" class="flex justify-center items-center min-h-[60vh]">
        <div class="text-2xl text-gray-600">加载中...</div>
      </div>

      <div v-else class="max-w-3xl mx-auto">
        <!-- Provider Selection -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-4">选择语音服务提供商</h3>
          <div class="grid grid-cols-3 gap-4">
            <button
              v-for="provider in providers"
              :key="provider.id"
              @click="selectProvider(provider.id)"
              :class="[
                'p-6 rounded-xl text-center font-bold transition-all',
                formData.provider === provider.id
                  ? 'bg-primary-500 text-white scale-105'
                  : 'bg-white text-primary-600 hover:bg-primary-50 border-2 border-primary-300'
              ]"
            >
              <div class="text-3xl mb-2">{{ provider.icon }}</div>
              <div>{{ provider.name }}</div>
            </button>
          </div>
        </div>

        <!-- Configuration Form -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-6">配置信息</h3>

          <!-- Baidu Config -->
          <div v-if="formData.provider === 'baidu'" class="space-y-4">
            <div>
              <label class="block text-gray-700 font-bold mb-2">App ID</label>
              <input v-model="formData.config.baidu.appId" type="text" class="input-field" />
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">API Key</label>
              <div class="relative">
                <input
                  v-model="formData.config.baidu.apiKey"
                  :type="showKeys.baidu.apiKey ? 'text' : 'password'"
                  class="input-field pr-12"
                />
                <button
                  @click="showKeys.baidu.apiKey = !showKeys.baidu.apiKey"
                  class="absolute right-3 top-1/2 text-gray-500 hover:text-gray-700 text-lg"
                >
                  {{ showKeys.baidu.apiKey ? '🙈' : '👁' }}
                </button>
              </div>
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">Secret Key</label>
              <div class="relative">
                <input
                  v-model="formData.config.baidu.secretKey"
                  :type="showKeys.baidu.secretKey ? 'text' : 'password'"
                  class="input-field pr-12"
                />
                <button
                  @click="showKeys.baidu.secretKey = !showKeys.baidu.secretKey"
                  class="absolute right-3 top-1/2 text-gray-500 hover:text-gray-700 text-lg"
                >
                  {{ showKeys.baidu.secretKey ? '🙈' : '👁' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Aliyun Config -->
          <div v-if="formData.provider === 'ali'" class="space-y-4">
            <div>
              <label class="block text-gray-700 font-bold mb-2">Access Key ID</label>
              <div class="relative">
                <input
                  v-model="formData.config.ali.accessKeyId"
                  :type="showKeys.ali.accessKeyId ? 'text' : 'password'"
                  class="input-field pr-12"
                />
                <button
                  @click="showKeys.ali.accessKeyId = !showKeys.ali.accessKeyId"
                  class="absolute right-3 top-1/2 text-gray-500 hover:text-gray-700 text-lg"
                >
                  {{ showKeys.ali.accessKeyId ? '🙈' : '👁' }}
                </button>
              </div>
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">Access Key Secret</label>
              <div class="relative">
                <input
                  v-model="formData.config.ali.accessKeySecret"
                  :type="showKeys.ali.accessKeySecret ? 'text' : 'password'"
                  class="input-field pr-12"
                />
                <button
                  @click="showKeys.ali.accessKeySecret = !showKeys.ali.accessKeySecret"
                  class="absolute right-3 top-1/2 text-gray-500 hover:text-gray-700 text-lg"
                >
                  {{ showKeys.ali.accessKeySecret ? '🙈' : '👁' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Tencent Config -->
          <div v-if="formData.provider === 'tencent'" class="space-y-4">
            <div>
              <label class="block text-gray-700 font-bold mb-2">Secret ID</label>
              <div class="relative">
                <input
                  v-model="formData.config.tencent.secretId"
                  :type="showKeys.tencent.secretId ? 'text' : 'password'"
                  class="input-field pr-12"
                />
                <button
                  @click="showKeys.tencent.secretId = !showKeys.tencent.secretId"
                  class="absolute right-3 top-1/2 text-gray-500 hover:text-gray-700 text-lg"
                >
                  {{ showKeys.tencent.secretId ? '🙈' : '👁' }}
                </button>
              </div>
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">Secret Key</label>
              <div class="relative">
                <input
                  v-model="formData.config.tencent.secretKey"
                  :type="showKeys.tencent.secretKey ? 'text' : 'password'"
                  class="input-field pr-12"
                />
                <button
                  @click="showKeys.tencent.secretKey = !showKeys.tencent.secretKey"
                  class="absolute right-3 top-1/2 text-gray-500 hover:text-gray-700 text-lg"
                >
                  {{ showKeys.tencent.secretKey ? '🙈' : '👁' }}
                </button>
              </div>
            </div>
          </div>

          <!-- CosyVoice Config -->
          <div v-if="formData.provider === 'cosyvoice'" class="space-y-4">
            <div>
              <label class="block text-gray-700 font-bold mb-2">语音ID (Voice ID)</label>
              <input v-model="formData.config.cosyvoice.voiceId" type="text" class="input-field" placeholder="留空使用默认语音" />
              <p class="text-sm text-gray-500 mt-1">留空则使用默认语音</p>
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">情感 (Emotion)</label>
              <select v-model="formData.config.cosyvoice.emotion" class="input-field">
                <option value="default">默认</option>
                <option value="sad">悲伤</option>
                <option value="happy">开心</option>
              </select>
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">Web服务端口</label>
              <input v-model.number="formData.config.cosyvoice.webPort" type="number" class="input-field" placeholder="7860" />
              <p class="text-sm text-gray-500 mt-1">默认为 7860，确保本地服务在此端口运行</p>
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">本地模型路径（可选）</label>
              <input v-model="formData.config.cosyvoice.localModelPath" type="text" class="input-field" placeholder="/path/to/model" />
              <p class="text-sm text-gray-500 mt-1">留空则使用Web API</p>
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">本地部署模式</label>
              <label class="flex items-center cursor-pointer">
                <input v-model="formData.config.cosyvoice.localDeployment" type="checkbox" class="w-6 h-6 mr-2" />
                <span>启用本地部署</span>
              </label>
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">使用GPU加速</label>
              <label class="flex items-center cursor-pointer">
                <input v-model="formData.config.cosyvoice.useGPU" type="checkbox" class="w-6 h-6 mr-2" />
                <span>启用GPU（需要NVIDIA GPU）</span>
              </label>
            </div>
          </div>

          <!-- Voice Settings -->
          <div class="border-t-2 border-gray-200 pt-6">
            <h4 class="text-xl font-bold text-gray-800 mb-4">语音设置</h4>
            <div class="space-y-4">
              <div>
                <label class="block text-gray-700 font-bold mb-2">语音类型</label>
                <select v-model="formData.voiceType" class="input-field">
                  <option value="female">女声</option>
                  <option value="male">男声</option>
                </select>
              </div>
              <div>
                <label class="block text-gray-700 font-bold mb-2">语速 ({{ formData.speed }})</label>
                <input v-model.number="formData.speed" type="range" min="0" max="15" class="w-full" />
              </div>
              <div>
                <label class="block text-gray-700 font-bold mb-2">音调 ({{ formData.pitch }})</label>
                <input v-model.number="formData.pitch" type="range" min="0" max="15" class="w-full" />
              </div>
              <div>
                <label class="block text-gray-700 font-bold mb-2">音量 ({{ formData.volume }})</label>
                <input v-model.number="formData.volume" type="range" min="0" max="15" class="w-full" />
              </div>
            </div>

            <div class="flex items-center gap-4 pt-4">
              <label class="flex items-center cursor-pointer">
                <input v-model="formData.isActive" type="checkbox" class="w-6 h-6 mr-2" />
                <span class="text-lg font-bold">启用此配置</span>
              </label>
            </div>
          </div>

          <div class="flex gap-4 pt-6">
            <button @click="saveConfig" class="btn-primary flex-1">
              保存配置
            </button>
            <button @click="testConnection" class="btn-secondary flex-1">
              测试连接
            </button>
          </div>
        </div>

        <!-- Test Area -->
        <div class="card">
          <h3 class="text-2xl font-bold text-gray-800 mb-4">测试朗读</h3>
          <div class="flex gap-4">
            <input v-model="testText" type="text" class="input-field flex-1" placeholder="输入要测试的文字" />
            <button @click="testSpeak" class="btn-primary">
              🔊 朗读
            </button>
          </div>
          <div v-if="testResult" :class="['mt-4 p-4 rounded-xl', testResult.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700']">
            {{ testResult.message }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ttsAPI } from '@/api'

const providers = [
  { id: 'baidu', name: '百度语音', icon: '🔊' },
  { id: 'ali', name: '阿里云', icon: '☁️' },
  { id: 'tencent', name: '腾讯云', icon: '💬' },
  { id: 'cosyvoice', name: 'CosyVoice', icon: '🎙️' }
]

const isLoading = ref(false)
// Keep actual sensitive data in memory
const actualSensitiveData = ref({
  baidu: { appId: '', apiKey: '', secretKey: '' },
  ali: { accessKeyId: '', accessKeySecret: '' },
  tencent: { secretId: '', secretKey: '' },
  cosyvoice: { voiceId: '', emotion: 'default', localModelPath: '', localDeployment: false, webPort: 7860, useGPU: false }
})
const showKeys = ref({
  baidu: { apiKey: false, secretKey: false },
  ali: { accessKeyId: false, accessKeySecret: false },
  tencent: { secretId: false, secretKey: false }
})

// Form data for display
const formData = ref({
  id: null,
  provider: 'baidu',
  config: {
    baidu: { appId: '', apiKey: '', secretKey: '' },
    ali: { accessKeyId: '', accessKeySecret: '' },
    tencent: { secretId: '', secretKey: '' },
    cosyvoice: { voiceId: '', emotion: 'default', localModelPath: '', localDeployment: false, webPort: 7860, useGPU: false }
  },
  voiceType: 'female',
  speed: 5,
  pitch: 5,
  volume: 5,
  isActive: false,
  hasCredentials: false
})
const testText = ref('测试语音朗读')
const testResult = ref(null)

const loadConfig = async () => {
  isLoading.value = true
  try {
    const response = await ttsAPI.getConfig()
    if (response.config) {
      // Keep actual sensitive data, use masked data for display
      actualSensitiveData.value = {
        baidu: {
          appId: response.config.config?.baidu?.appId || '',
          apiKey: actualSensitiveData.value.baidu.apiKey || response.config.config?.baidu?.apiKey || '',
          secretKey: actualSensitiveData.value.baidu.secretKey || response.config.config?.baidu?.secretKey || ''
        },
        ali: {
          accessKeyId: actualSensitiveData.value.ali.accessKeyId || response.config.config?.ali?.accessKeyId || '',
          accessKeySecret: actualSensitiveData.value.ali.accessKeySecret || response.config.config?.ali?.accessKeySecret || ''
        },
        tencent: {
          secretId: actualSensitiveData.value.tencent.secretId || response.config.config?.tencent?.secretId || '',
          secretKey: actualSensitiveData.value.tencent.secretKey || response.config.config?.tencent?.secretKey || ''
        },
        cosyvoice: {
          voiceId: response.config.config?.cosyvoice?.voiceId || '',
          emotion: response.config.config?.cosyvoice?.emotion || 'default',
          localModelPath: response.config.config?.cosyvoice?.localModelPath || '',
          localDeployment: response.config.config?.cosyvoice?.localDeployment || false,
          webPort: response.config.config?.cosyvoice?.webPort || 7860,
          useGPU: response.config.config?.cosyvoice?.useGPU || false
        }
      }

      formData.value = {
        id: response.config.id || null,
        provider: response.config.provider || 'baidu',
        config: {
          baidu: {
            appId: response.config.config?.baidu?.appId || '',
            apiKey: actualSensitiveData.value.baidu.apiKey || '',
            secretKey: actualSensitiveData.value.baidu.secretKey || ''
          },
          ali: {
            accessKeyId: actualSensitiveData.value.ali.accessKeyId || '',
            accessKeySecret: actualSensitiveData.value.ali.accessKeySecret || ''
          },
          tencent: {
            secretId: actualSensitiveData.value.tencent.secretId || '',
            secretKey: actualSensitiveData.value.tencent.secretKey || ''
          },
          cosyvoice: {
            voiceId: response.config.config?.cosyvoice?.voiceId || '',
            emotion: response.config.config?.cosyvoice?.emotion || 'default',
            localModelPath: response.config.config?.cosyvoice?.localModelPath || '',
            localDeployment: response.config.config?.cosyvoice?.localDeployment || false,
            webPort: response.config.config?.cosyvoice?.webPort || 7860,
            useGPU: response.config.config?.cosyvoice?.useGPU || false
          }
        },
        voiceType: response.config.voiceType || 'female',
        speed: response.config.speed || 5,
        pitch: response.config.pitch || 5,
        volume: response.config.volume || 5,
        isActive: response.config.isActive || false,
        hasCredentials: response.config.hasCredentials || false
      }
    }
  } catch (error) {
    console.error('Failed to load config:', error)
  } finally {
    isLoading.value = false
  }
}

const selectProvider = (provider) => {
  formData.value.provider = provider
}

const saveConfig = async () => {
  console.log('Saving TTS config:', JSON.stringify(formData.value, null, 2))

  // Validate required fields based on provider
  const provider = formData.value.provider
  const config = formData.value.config[provider]

  if (provider === 'baidu') {
    if (!config.appId || !config.apiKey || !config.secretKey) {
      alert('请填写完整的百度 TTS 配置：App ID、API Key 和 Secret Key 都是必填项')
      return
    }
  } else if (provider === 'ali') {
    if (!config.accessKeyId || !config.accessKeySecret) {
      alert('请填写完整的阿里云 TTS 配置：Access Key ID 和 Access Key Secret 都是必填项')
      return
    }
  } else if (provider === 'tencent') {
    if (!config.secretId || !config.secretKey) {
      alert('请填写完整的腾讯云 TTS 配置：Secret ID 和 Secret Key 都是必填项')
      return
    }
  } else if (provider === 'cosyvoice') {
    // CosyVoice has optional fields, no mandatory validation needed
    // Just verify web port is valid
    if (config.webPort && (config.webPort < 1024 || config.webPort > 65535)) {
      alert('Web服务端口号必须在 1024 到 65535 之间')
      return
    }
  }

  // Update actual sensitive data with new values
  actualSensitiveData.value = {
    baidu: {
      appId: formData.value.config.baidu.appId,
      apiKey: formData.value.config.baidu.apiKey,
      secretKey: formData.value.config.baidu.secretKey
    },
    ali: {
      accessKeyId: formData.value.config.ali.accessKeyId,
      accessKeySecret: formData.value.config.ali.accessKeySecret
    },
    tencent: {
      secretId: formData.value.config.tencent.secretId,
      secretKey: formData.value.config.tencent.secretKey
    },
    cosyvoice: {
      voiceId: formData.value.config.cosyvoice.voiceId,
      emotion: formData.value.config.cosyvoice.emotion,
      localModelPath: formData.value.config.cosyvoice.localModelPath,
      localDeployment: formData.value.config.cosyvoice.localDeployment,
      webPort: formData.value.config.cosyvoice.webPort,
      useGPU: formData.value.config.cosyvoice.useGPU
    }
  }

  try {
    const response = await ttsAPI.updateConfig(formData.value)
    console.log('Save response:', response)
    if (response.success) {
      alert('配置保存成功！')
    } else {
      alert('保存配置失败：' + (response.message || '未知错误'))
    }
  } catch (error) {
    console.error('Save error:', error)
    alert('保存配置失败：' + (error.message || error.toString() || '未知错误'))
  }
}

const testConnection = async () => {
  testResult.value = { success: true, message: '测试中...' }
  try {
    const response = await ttsAPI.testConnection()
    testResult.value = response
  } catch (error) {
    testResult.value = { success: false, message: '测试失败' + (error.message || '') }
  }
}

const testSpeak = async () => {
  try {
    const response = await ttsAPI.speak(testText.value)
    if (response.type === 'audio' && response.audio) {
      const audioSrc = `data:audio/mp3;base64,${response.audio}`
      const audio = new Audio(audioSrc)
      audio.play()
    } else if (response.type === 'url' && (response.url || response.audioUrl)) {
      const audio = new Audio(response.audioUrl || response.url)
      audio.play()
    } else {
      alert('不支持的音频格式')
    }
  } catch (error) {
    alert('朗读失败：' + (error.message || '未知错误'))
  }
}

onMounted(() => {
  loadConfig()
})
</script>
