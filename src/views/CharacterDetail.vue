<template>
  <div class="min-h-screen bg-gradient-to-br from-yellow-50 via-pink-50 to-orange-100 pb-8">
    <!-- Header -->
    <header class="bg-white shadow-lg border-b-4 border-orange-300 sticky top-0 z-50">
      <button @click="$router.back()" class="absolute left-4 top-4 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200 text-gray-700 rounded-xl transition-colors z-10 border-2 border-purple-200 flex items-center gap-2">
        <span>🔙</span> 返回
      </button>
      <h1 class="text-2xl font-bold text-primary-600 text-center py-4 flex items-center justify-center gap-2">
        <span class="text-3xl">📖</span> 汉字详情
      </h1>
    </header>

    <div class="container mx-auto px-4 py-8 relative z-10">
      <div v-if="isLoading" class="flex justify-center items-center min-h-[60vh]">
        <div class="text-2xl text-gray-600 flex items-center gap-2">
          <span class="text-4xl animate-spin">⏳</span> 加载中...
        </div>
      </div>

      <div v-else-if="character" class="max-w-2xl mx-auto space-y-6">
        <!-- Character Display -->
        <div class="card bg-gradient-to-br from-white via-yellow-50 to-orange-50 border-4 border-dashed border-orange-300">
          <div class="flex items-stretch gap-6 mb-4">
            <!-- Character (Left) -->
            <div class="flex-shrink-0 text-center h-[10rem]">
              <div class="text-[8rem] font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary-500 to-orange-500 cursor-pointer hover:scale-110 transition-transform leading-none"
                   @click="speakCharacter">
                {{ character.char }}
              </div>
              <button @click="speakCharacter"
                      class="btn-primary text-sm py-2 px-4 rounded-xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl flex items-center justify-center gap-1 mx-auto mt-2">
                <span class="text-lg">🔊</span> 朗读
              </button>
            </div>

            <!-- AI Generated Image (Center) -->
            <div v-if="character.imageUrl" class="flex-shrink-0 h-[10rem] w-[10rem]">
              <img :src="character.imageUrl" :alt="character.char" class="w-full h-full object-cover rounded-xl border-2 border-orange-300 shadow-md hover:scale-105 transition-transform">
            </div>

            <!-- Pinyin and Strokes (Right - Vertical) -->
            <div class="flex-1 space-y-3 h-[10rem]">
              <!-- Pinyin -->
              <div class="card bg-gradient-to-r from-blue-100 to-purple-100 p-3 rounded-xl border-2 border-blue-300 flex-1">
                <div class="flex items-center justify-between gap-2 h-full">
                  <div class="flex items-center gap-2">
                    <span class="text-xl">🎵</span>
                    <span class="text-base font-bold text-gray-700">拼音</span>
                  </div>
                  <span class="text-3xl font-bold text-blue-600">{{ character.pinyin || '-' }}</span>
                </div>
              </div>

              <!-- Strokes -->
              <div class="card bg-gradient-to-r from-green-100 to-teal-100 p-3 rounded-xl border-2 border-green-300 flex-1">
                <div class="flex items-center justify-between gap-2 h-full">
                  <div class="flex items-center gap-2">
                    <span class="text-xl">✏️</span>
                    <span class="text-base font-bold text-gray-700">笔画</span>
                  </div>
                  <span class="text-3xl font-bold text-green-600">{{ character.strokes || '未知' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Meaning -->
        <div class="mb-4">
          <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span class="text-2xl">💡</span> 意思
          </h3>
          <div class="card bg-gradient-to-r from-yellow-100 to-orange-100 p-3 rounded-xl border-2 border-yellow-300">
            <p class="text-base text-gray-800">{{ character.meaning }}</p>
          </div>
        </div>

        <!-- Words Section -->
        <div class="mb-4">
          <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span class="text-2xl">📝</span> 词组
          </h3>
          <div class="card bg-gradient-to-r from-yellow-100 to-orange-100 p-3 rounded-xl border-2 border-yellow-300">
            <div class="flex flex-wrap gap-2">
              <span v-for="word in character.words"
                    :key="word"
                    @click="speakText(word)"
                    class="bg-gradient-to-r from-orange-100 to-pink-100 text-orange-700 px-3 py-2 rounded-lg border-2 border-orange-300 font-bold text-base cursor-pointer hover:scale-105 transition-transform flex items-center gap-2 hover:shadow-lg">
                {{ word }} <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
                </svg>
              </span>
            </div>
          </div>
        </div>

        <!-- Examples Section -->
        <div class="mb-6">
          <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span class="text-2xl">📚</span> 例句
          </h3>
          <div class="card bg-gradient-to-r from-yellow-100 to-orange-100 p-3 rounded-xl border-2 border-yellow-300">
            <div class="space-y-2">
              <div v-for="(example, index) in character.examples"
                   :key="index"
                   @click="speakText(example)"
                   class="bg-white p-3 rounded-lg border-2 border-pink-200 cursor-pointer hover:scale-105 transition-transform border-2 hover:border-pink-400 hover:shadow-lg">
                <p class="text-base text-gray-700 flex items-center gap-2">{{ example }} <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
                </svg></p>
              </div>
            </div>
          </div>
        </div>

        <!-- Back Button -->
        <button @click="$router.back()"
                class="w-full btn-secondary text-xl py-6 rounded-2xl border-b-4 border-gray-400 active:border-b-0 active:translate-y-1 transition-all hover:shadow-2xl flex items-center justify-center gap-2">
          <span class="text-2xl">🔙</span> 返回
        </button>
      </div>

      <div v-else class="text-center py-12">
        <div class="text-8xl mb-4 animate-bounce">📚</div>
        <p class="text-2xl text-gray-600">未找到汉字信息</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { characterAPI, ttsAPI } from '@/api'

const route = useRoute()
const router = useRouter()

const character = ref(null)
const isLoading = ref(true)

const speakCharacter = async () => {
  if (!character.value) return
  try {
    const response = await ttsAPI.speak(character.value.char)
    if (response.type === 'audio' && response.audio) {
      const audioSrc = `data:audio/mp3;base64,${response.audio}`
      const audio = new Audio(audioSrc)
      audio.play()
    } else if (response.type === 'url' && response.url) {
      const audio = new Audio(response.url)
      audio.play()
    }
  } catch (error) {
    console.error('TTS error:', error)
  }
}

const speakText = async (text) => {
  if (!text) return
  try {
    const response = await ttsAPI.speak(text)
    if (response.type === 'audio' && response.audio) {
      const audioSrc = `data:audio/mp3;base64,${response.audio}`
      const audio = new Audio(audioSrc)
      audio.play()
    } else if (response.type === 'url' && response.url) {
      const audio = new Audio(response.url)
      audio.play()
    }
  } catch (error) {
    console.error('TTS error:', error)
    alert('朗读失败：' + (error.message || '未知错误'))
  }
}

onMounted(async () => {
  const charId = route.params.id
  console.log('CharDetail - charId:', charId)

  if (charId) {
    try {
      const response = await characterAPI.getById(charId)
      console.log('CharDetail - API response:', response)
      if (response.success) {
        character.value = response.character
        console.log('CharDetail - character:', character.value)
      }
    } catch (error) {
      console.error('Failed to load character:', error)
    } finally {
      isLoading.value = false
    }
  } else {
    isLoading.value = false
  }
})
</script>
