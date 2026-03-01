<template>
  <div class="min-h-screen bg-gradient-to-br from-yellow-50 via-pink-50 to-orange-100 pb-8">
    <!-- Header -->
    <header class="bg-white shadow-lg border-b-4 border-orange-300 sticky top-0 z-50">
      <button @click="$router.back()" class="absolute left-4 top-4 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200 text-gray-700 rounded-xl transition-colors z-10 border-2 border-purple-200 flex items-center gap-2">
        <span>🔙</span> 返回
      </button>
      <h1 class="text-2xl font-bold text-primary-600 text-center py-4 flex items-center justify-center gap-2">
        <span class="text-3xl">📚</span> 已学汉字
      </h1>
    </header>

    <div class="container mx-auto px-4 py-8 relative z-10">
      <!-- Level Selector -->
      <div class="card mb-6 border-4 border-dashed border-orange-300" v-if="!isSimpleMode">
        <h2 class="text-3xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span class="text-4xl">🎯</span> 选择级别
        </h2>
        <div class="flex flex-wrap gap-3">
          <button
            v-for="level in 30"
            :key="level"
            @click="selectLevel(level)"
            :class="[
              'px-4 py-3 rounded-xl font-bold transition-all border-2',
              currentLevel === level
                ? 'bg-gradient-to-br from-primary-500 to-orange-500 text-white scale-110 ring-4 ring-primary-300 border-primary-500'
                : isLevelUnlocked(level)
                ? 'bg-white text-primary-600 hover:bg-gradient-to-br hover:from-primary-50 hover:to-orange-50 border-primary-300 shadow-md hover:shadow-lg hover:scale-105'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed border-gray-300'
            ]"
            :disabled="!isLevelUnlocked(level)"
          >
            {{ level }}
          </button>
        </div>
      </div>

      <!-- Level Info -->
      <div class="card mb-6 bg-gradient-to-r from-blue-50 to-purple-50 border-4 border-dashed border-blue-300 text-center">
        <h2 class="text-3xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
          <span class="text-4xl">📊</span> {{ isSimpleMode ? '本级学习信息' : '学习信息' }}
        </h2>
        <p class="text-xl text-gray-600 flex items-center justify-center gap-2">
          <span class="text-2xl">⭐</span> 当前级别：第 <span class="text-2xl font-bold text-primary-600">{{ currentLevel }} 级</span>
        </p>
        <p class="text-lg text-gray-500 mt-2 flex items-center justify-center gap-2">
          <span class="text-xl">✅</span> {{ isSimpleMode ? '本级已学' : '本级已学' }} <span class="text-2xl font-bold text-green-600">{{ learnedCharsByLevel.length }}</span> 个汉字
        </p>
        <p v-if="!isSimpleMode" class="text-lg text-gray-500 mt-2 flex items-center justify-center gap-2">
          <span class="text-xl">📈</span> 所有级别共学 <span class="text-2xl font-bold text-purple-600">{{ totalLearnedChars }}</span> 个汉字
        </p>
      </div>

      <!-- Empty State -->
      <div v-if="learnedCharsByLevel.length === 0" class="card text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 border-4 border-dashed border-gray-300">
        <div class="text-8xl mb-4 animate-bounce">📚</div>
        <p class="text-2xl text-gray-600 mb-2">本级别还没有学会任何汉字</p>
        <p class="text-xl text-gray-500 flex items-center justify-center gap-2">
          <span class="text-2xl">🚀</span> 快去学习吧！
        </p>
      </div>

      <!-- Characters Grid -->
      <div v-if="learnedCharsByLevel.length > 0" class="grid grid-cols-5 md:grid-cols-10 gap-4">
        <button
          v-for="char in learnedCharsByLevel"
          :key="char.id"
          @click="showCharacterDetail(char)"
          class="card hover:scale-110 transition-all duration-200 text-center bg-gradient-to-br from-green-100 to-green-200 border-2 border-green-400 rounded-xl shadow-md hover:shadow-xl"
        >
          <div class="text-4xl font-bold text-green-700">{{ char.char }}</div>
          <div class="text-sm text-gray-600">{{ char.pinyin }}</div>
        </button>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.pages > 1" class="flex justify-center mt-6 space-x-3">
        <button
          v-if="pagination.page > 1"
          @click="loadPage(pagination.page - 1)"
          class="btn-secondary px-6 py-3 rounded-xl border-b-4 border-gray-400 active:border-b-0 active:translate-y-1 transition-all"
        >
          <span class="text-xl">🔙</span> 上一页
        </button>
        <span class="px-6 py-3 text-gray-600 text-xl bg-white rounded-xl shadow-md">
          第 {{ pagination.page }} / {{ pagination.pages }} 页
        </span>
        <button
          v-if="pagination.page < pagination.pages"
          @click="loadPage(pagination.page + 1)"
          class="btn-secondary px-6 py-3 rounded-xl border-b-4 border-gray-400 active:border-b-0 active:translate-y-1 transition-all"
        >
          下一页 <span class="text-xl">➡️</span>
        </button>
      </div>
    </div>

    <!-- Character Detail Modal -->
    <div v-if="selectedCharacter" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 pt-16" @click="selectedCharacter = null">
      <div class="card max-w-2xl w-full mx-4 bg-gradient-to-br from-white via-yellow-50 to-orange-50 border-4 border-dashed border-orange-300" @click.stop>
        <!-- Top Section: Character and Info -->
        <div class="flex items-stretch gap-6 mb-4">
          <!-- Character (Left) -->
          <div class="flex-shrink-0 text-center h-[10rem]">
            <div class="text-[8rem] font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary-500 to-orange-500 leading-none">
              {{ selectedCharacter.char }}
            </div>
          </div>

          <!-- AI Generated Image (Center) -->
          <div v-if="selectedCharacter.imageUrl" class="flex-shrink-0 h-[10rem] w-[10rem]">
            <img :src="selectedCharacter.imageUrl" :alt="selectedCharacter.char" class="w-full h-full object-cover rounded-xl border-2 border-orange-300 shadow-md hover:scale-105 transition-transform">
          </div>

          <!-- Pinyin and Strokes (Right - Vertical) -->
          <div class="flex-1 space-y-3 h-[10rem]">
            <!-- Pinyin -->
            <div class="card bg-gradient-to-r from-blue-100 to-purple-100 p-3 rounded-xl border-2 border-blue-300 flex-1">
              <div class="flex items-center justify-between gap-2 h-full">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🎵</span>
                  <span class="text-lg font-bold text-gray-700">拼音</span>
                </div>
                <span class="text-3xl font-bold text-blue-600">{{ selectedCharacter.pinyin }}</span>
              </div>
            </div>

            <!-- Strokes -->
            <div class="card bg-gradient-to-r from-green-100 to-teal-100 p-3 rounded-xl border-2 border-green-300 flex-1">
              <div class="flex items-center justify-between gap-2 h-full">
                <div class="flex items-center gap-2">
                  <span class="text-xl">✏️</span>
                  <span class="text-lg font-bold text-gray-700">笔画</span>
                </div>
                <span class="text-3xl font-bold text-green-600">{{ selectedCharacter.strokes || '未知' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Meaning Section -->
        <div class="mb-4">
          <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span class="text-2xl">💡</span> 意思
          </h3>
          <div class="card bg-gradient-to-r from-yellow-100 to-orange-100 p-4 rounded-xl border-2 border-yellow-300">
            <div class="text-lg text-gray-800">{{ selectedCharacter.meaning }}</div>
          </div>
        </div>

        <!-- Words Section -->
        <div v-if="selectedCharacter.words && selectedCharacter.words.length > 0" class="mb-4">
          <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span class="text-2xl">📝</span> 词组
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="word in selectedCharacter.words"
              :key="word"
              class="px-4 py-2 bg-gradient-to-r from-orange-100 to-pink-100 text-orange-700 rounded-lg border-2 border-orange-300 font-bold text-lg"
            >
              {{ word }}
            </span>
          </div>
        </div>

        <!-- Examples Section -->
        <div v-if="selectedCharacter.examples && selectedCharacter.examples.length > 0" class="mb-6">
          <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span class="text-2xl">📚</span> 例句
          </h3>
          <div class="space-y-2">
            <p
              v-for="(example, index) in selectedCharacter.examples"
              :key="index"
              class="text-lg text-gray-700 bg-white p-3 rounded-lg border-2 border-pink-200"
            >
              {{ example }}
            </p>
          </div>
        </div>

        <div class="text-center text-sm text-gray-500 mb-4 bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-xl border-2 border-blue-200">
          <span class="text-xl">📌</span> 第 <span class="font-bold text-blue-600">{{ selectedCharacter.level }}</span> 级 · 第 <span class="font-bold text-purple-600">{{ characterOrder }}</span> 字
        </div>

        <button @click="selectedCharacter = null" class="btn-primary w-full py-4 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-2xl flex items-center justify-center gap-2">
          <span class="text-2xl">✅</span> 关闭
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { learningAPI } from '@/api'

const route = useRoute()
const authStore = useAuthStore()

const learnedChars = ref([])
const pagination = ref({
  page: 1,
  limit: 100,
  total: 0,
  pages: 0
})
const selectedLevel = ref(null)
const selectedCharacter = ref(null)

const user = computed(() => authStore.user)
const unlockedLevels = computed(() => user.value?.unlockedLevels || [1])
const currentLevel = computed(() => selectedLevel.value || user.value?.level || 1)

// Check if simple mode (homepage only)
const isSimpleMode = computed(() => {
  return route.query.simple === 'true' || route.query.simple === true
})

// Get learned chars for current level
const learnedCharsByLevel = computed(() => {
  return learnedChars.value.filter(c => c.level === currentLevel.value)
})

// Get all learned chars count across all levels
const totalLearnedChars = computed(() => learnedChars.value.length)

// Get character order in current level (by frequency descending)
const characterOrder = computed(() => {
  if (!selectedCharacter.value) return 1
  // Use learnedCharsByLevel which is sorted by frequency (from API response)
  const levelChars = learnedCharsByLevel.value.sort((a, b) => b.frequency - a.frequency)
  const index = levelChars.findIndex(c => c.char === selectedCharacter.value.char)
  return index >= 0 ? index + 1 : 1
})

const isLevelUnlocked = (level) => {
  return unlockedLevels.value?.includes(level)
}

const loadLearnedChars = async () => {
  try {
    const level = currentLevel.value
    console.log('loadLearnedChars - level:', level)

    // Get all learned characters from all unlocked levels
    const response = await learningAPI.getLearned({ limit: 1000 })
    console.log('loadLearnedChars - learned chars:', response.characters?.length)

    learnedChars.value = response.characters || []

    // Set pagination based on current level's learned chars
    const levelLearned = response.characters.filter(c => c.level === level).length
    pagination.value = {
      page: 1,
      limit: 100,
      total: levelLearned,
      pages: Math.ceil(levelLearned / 100)
    }
  } catch (error) {
    console.error('Failed to load learned characters:', error)
  }
}

const selectLevel = async (level) => {
  if (!isLevelUnlocked(level)) return

  selectedLevel.value = level
  pagination.value = {
    page: 1,
    limit: 100,
    total: 0,
    pages: 0
  }
  await loadLearnedChars()
}

const loadPage = (page) => {
  pagination.value.page = page
  loadLearnedChars()
}

const showCharacterDetail = (char) => {
  selectedCharacter.value = char
}

onMounted(async () => {
  await authStore.refreshUser()
  // Get current study level from localStorage
  const currentStudyLevel = localStorage.getItem('currentStudyLevel')
  console.log('onMounted - currentStudyLevel from localStorage:', currentStudyLevel)
  selectedLevel.value = currentStudyLevel ? parseInt(currentStudyLevel) : (authStore.user?.level || 1)
  console.log('onMounted - selectedLevel set to:', selectedLevel.value)
  await loadLearnedChars()
})
</script>
