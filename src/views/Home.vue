<template>
  <div class="min-h-screen bg-gradient-to-br from-yellow-50 via-pink-50 to-orange-100">
    <!-- Header -->
    <header class="bg-white shadow-lg border-b-4 border-orange-300 sticky top-0 z-50">
      <div class="container mx-auto px-4 py-4 flex items-center justify-between">
        <h1 class="text-3xl font-bold text-primary-600 flex items-center gap-2">
          <span class="text-4xl">🐼</span> 儿童识字App
        </h1>
        <div class="flex items-center space-x-4">
          <button
            v-if="authStore.isAdmin"
            @click="$router.push('/admin')"
            class="btn-secondary text-sm py-2 px-4 rounded-2xl border-2 border-gray-300 hover:border-primary-400"
          >
            ⚙️ 管理后台
          </button>
          <button @click="handleLogout" class="text-gray-600 hover:text-red-500 text-xl px-3 py-1 rounded-xl hover:bg-red-50 transition-colors">
            👋 退出
          </button>
        </div>
      </div>
    </header>

    <div class="container mx-auto px-4 py-8 relative z-10">
      <!-- User Info Card -->
      <div class="card mb-8 text-center border-4 border-dashed border-orange-300 bg-white/95 backdrop-blur-sm">
        <div v-if="user" class="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8">
          <div class="w-28 h-28 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-xl cursor-pointer hover:scale-110 transition-transform overflow-hidden border-4 border-white" @click="$router.push('/settings')">
            <img
              v-if="avatarUrl"
              :src="avatarUrl"
              :alt="user.nickname || user.username"
              class="w-full h-full object-cover"
            />
            <div v-else>
              {{ user.nickname?.[0] || user.username[0] }}
            </div>
          </div>
          <div class="flex flex-col items-center">
            <h2 class="text-4xl font-bold text-gray-800 cursor-pointer hover:text-primary-600 flex items-center gap-2" @click="$router.push('/settings')">
              🌟 {{ user.nickname || user.username }} 🌟
            </h2>
            <p class="text-xl text-gray-600 mt-2">已解锁至第 <span class="text-2xl font-bold text-primary-600">{{ maxUnlockedLevel }}</span> 级</p>
            <p class="text-lg text-gray-500 mt-1 cursor-pointer hover:text-orange-600 flex items-center gap-2" @click="showLevelSelector = true">
              📚 当前学习：第 <span class="text-xl font-bold text-orange-600">{{ currentStudyLevel || user.level }}</span> 级 📖
            </p>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="grid grid-cols-2 gap-6 mb-8">
        <button @click="handleStartLearning" class="btn-primary text-xl py-6 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-2xl">
          <div class="flex items-center justify-center gap-3">
            <span class="text-3xl">📖</span>
            <span>开始学习</span>
          </div>
        </button>
        <button @click="viewLearnedChars" class="btn-success text-xl py-6 rounded-2xl border-b-4 border-success-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-2xl">
          <div class="flex items-center justify-center gap-3">
            <span class="text-3xl">📚</span>
            <span>已学汉字</span>
          </div>
        </button>
      </div>

      <!-- Test Button -->
      <div class="mb-8">
        <button
          @click="handleStartTest"
          class="w-full text-xl py-6 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 border-b-4"
          :class="isTestEligible
            ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
            : 'bg-gray-400 cursor-not-allowed text-gray-200'
          "
        >
          <div class="flex items-center justify-center gap-3">
            <span class="text-3xl">🎯</span>
            <span>学习测试</span>
          </div>
        </button>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div class="card bg-gradient-to-br from-yellow-400 to-orange-500 text-white text-center rounded-xl shadow-lg border-2 border-yellow-300 py-3">
          <div class="text-3xl font-bold">{{ progress.learnedInLevel }}</div>
          <div class="text-lg">已学会</div>
        </div>
        <div class="card bg-gradient-to-br from-gray-400 to-gray-500 text-white text-center rounded-xl shadow-lg border-2 border-gray-300 py-3">
          <div class="text-3xl font-bold">{{ progress.unknownInLevel }}</div>
          <div class="text-lg">不认识</div>
        </div>
        <div class="card bg-gradient-to-br from-blue-400 to-blue-500 text-white text-center rounded-xl shadow-lg border-2 border-blue-300 py-3">
          <div class="text-3xl font-bold">{{ testStats.accuracyPercent }}%</div>
          <div class="text-lg">测试正确率</div>
        </div>
        <div class="card bg-gradient-to-br from-purple-400 to-purple-500 text-white text-center rounded-xl shadow-lg border-2 border-purple-300 py-3">
          <div class="text-3xl font-bold">{{ progress.levelTotalTestScore || 0 }}</div>
          <div class="text-lg">测试得分</div>
        </div>
      </div>

      <!-- Progress Section -->
      <div class="card mb-8">
        <h3 class="text-2xl font-bold text-gray-800 mb-4">学习进度</h3>
        <div class="mb-6">
          <div class="flex justify-between mb-2">
            <span class="text-lg">当前级别进度</span>
            <span class="text-lg font-bold">{{ progress.progressPercent }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-8">
            <div
              class="bg-gradient-to-r from-primary-400 to-orange-500 h-8 rounded-full transition-all duration-500"
              :style="{ width: `${progress.progressPercent}%` }"
            >
            </div>
          </div>
          <div class="flex justify-between text-gray-600 mt-2">
            <span>已学 {{ progress.learnedInLevel }} 个字</span>
            <span>共 {{ progress.totalInLevel }} 个字</span>
          </div>
        </div>
        <div>
          <div class="flex justify-between mb-2">
            <span class="text-lg">总体进度</span>
            <span class="text-lg font-bold">{{ overallProgressPercent }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-8">
            <div
              class="bg-gradient-to-r from-blue-400 to-purple-500 h-8 rounded-full transition-all duration-500"
              :style="{ width: `${overallProgressPercent}%` }"
            >
            </div>
          </div>
          <div class="flex justify-between text-gray-600 mt-2">
            <span>已学 {{ progress.totalLearned || 0 }} 个字</span>
            <span>共 {{ totalCharactersCount }} 个字</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Level Selector Modal -->
    <div v-if="showLevelSelector" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="showLevelSelector = false">
      <div class="card max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto" @click.stop>
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-2xl font-bold text-gray-800">选择学习级别</h3>
          <button @click="showLevelSelector = false" class="text-gray-600 hover:text-gray-800 text-3xl">
            ✕
          </button>
        </div>
        <div class="grid grid-cols-5 md:grid-cols-10 gap-3">
          <button
            v-for="level in 30"
            :key="level"
            @click="selectLevel(level)"
            :class="[
              'p-4 rounded-xl font-bold transition-all',
              currentStudyLevel === level
                ? 'bg-gradient-to-br from-primary-500 to-orange-500 text-white scale-110 ring-4 ring-primary-300'
                : isLevelUnlocked(level)
                ? 'bg-white text-primary-600 hover:bg-gradient-to-br hover:from-primary-50 hover:to-orange-50 border-2 border-primary-300 shadow-md hover:shadow-lg'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            ]"
            :disabled="!isLevelUnlocked(level)"
          >
            {{ level }}
          </button>
        </div>
      </div>
    </div>

    <!-- Level Complete Dialog -->
    <div v-if="showLevelCompleteDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="showLevelCompleteDialog = false">
      <div class="card max-w-lg w-full mx-4" @click.stop>
        <div class="text-center mb-6">
          <div class="text-6xl mb-4">✅</div>
          <h2 class="text-3xl font-bold text-gray-800 mb-4">已完成学习</h2>
          <p class="text-xl text-gray-600 mb-8">
            您已完成学习，本级内容到已学汉字查看
          </p>
        </div>
        <div class="space-y-4">
          <button @click="viewLearnedChars" class="btn-primary w-full">
            查看本级已学汉字
          </button>
          <button @click="showLevelCompleteDialog = false" class="btn-secondary w-full">
            返回首页
          </button>
        </div>
      </div>
    </div>

    <!-- Test Warning Dialog -->
    <div v-if="showTestWarningDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="showTestWarningDialog = false">
      <div class="card max-w-lg w-full mx-4" @click.stop>
        <div class="text-center mb-6">
          <div class="text-6xl mb-4">😕</div>
          <h2 class="text-3xl font-bold text-gray-800 mb-4">学习进度不足</h2>
          <p class="text-xl text-gray-600 mb-8">
            学的还不够多，至少学会50个字后可以开始测试 📖
          </p>
        </div>
        <button @click="showTestWarningDialog = false" class="btn-primary w-full">
          知道了
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { userAPI, learningAPI, characterAPI } from '@/api'

const router = useRouter()
const authStore = useAuthStore()

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const user = computed(() => authStore.user)

// Get full avatar URL with server address
const avatarUrl = computed(() => {
  if (!user.value?.avatar) return ''
  // If avatar already has full URL, return as is
  if (user.value.avatar.startsWith('http')) return user.value.avatar
  // Otherwise prepend server address
  return `${API_BASE_URL}${user.value.avatar}`
})

const progress = ref({
  learnedInLevel: 0,
  knownInLevel: 0,
  unknownInLevel: 0,
  testedInLevel: 0,
  totalInLevel: 100,
  progressPercent: 0,
  totalLearned: 0
})
const testStats = ref({
  correctCount: 0,
  totalCount: 0,
  accuracyPercent: 0
})
const totalCharactersCount = ref(3000)
const showLevelSelector = ref(false)
const showLevelCompleteDialog = ref(false)
const showTestWarningDialog = ref(false)
const isTestEligible = ref(false)
const testEligibilityLoading = ref(true)
const currentStudyLevel = ref(null)

const isLevelUnlocked = (level) => {
  return user.value?.unlockedLevels?.includes(level)
}

const loadProgress = async () => {
  try {
    // Get current study level from localStorage
    const levelStr = localStorage.getItem('currentStudyLevel')
    const level = levelStr ? parseInt(levelStr) : (user.value?.level || 1)

    // Update currentStudyLevel ref
    currentStudyLevel.value = level

    // Get total characters count from database
    const totalResponse = await characterAPI.getTotalCharactersCount()
    console.log('loadProgress - totalResponse:', totalResponse)
    totalCharactersCount.value = totalResponse.total || 3000

    // Get progress for current study level
    const response = await userAPI.getProgress(level)
    console.log('loadProgress - response:', response)
    progress.value = response.progress

    // Get test statistics for current study level
    const testStatsResponse = await userAPI.getTestStats(level)
    console.log('loadProgress - testStatsResponse:', testStatsResponse)
    testStats.value = testStatsResponse
  } catch (error) {
    console.error('Failed to load progress:', error)
  }
}

const selectLevel = async (level) => {
  if (!isLevelUnlocked(level)) return
  // Just update the current study level, don't modify user.level in database
  currentStudyLevel.value = level
  localStorage.setItem('currentStudyLevel', String(level))
  showLevelSelector.value = false
  // Load progress for the selected level
  await loadProgress()
  // Check test eligibility for the selected level
  await checkTestEligibility()
}

const maxUnlockedLevel = computed(() => {
  if (!user.value?.unlockedLevels || user.value.unlockedLevels.length === 0) {
    return 1
  }
  return Math.max(...user.value.unlockedLevels)
})

const overallProgressPercent = computed(() => {
  return Math.floor(((progress.value.totalLearned || 0) / totalCharactersCount.value) * 100)
})

const viewLearnedChars = () => {
  router.push('/learned-chars?simple=true')
}

const handleStartLearning = () => {
  const maxLevel = maxUnlockedLevel.value
  const level = currentStudyLevel.value || authStore.user?.level || 1

  // Check if current study level is not to max unlocked level
  if (level < maxLevel) {
    // This level is completed, show dialog
    showLevelCompleteDialog.value = true
  } else {
    // Current study level is max unlocked, go to learning
    router.push('/learn')
  }
}

const handleStartTest = async () => {
  if (!isTestEligible.value) {
    showTestWarningDialog.value = true
    return
  }
  router.push('/test')
}

const checkTestEligibility = async () => {
  try {
    testEligibilityLoading.value = true
    // Get current study level from localStorage
    const currentStudyLevel = localStorage.getItem('currentStudyLevel')
    const level = currentStudyLevel ? parseInt(currentStudyLevel) : (user.value?.level || 1)
    console.log('checkTestEligibility - currentStudyLevel:', currentStudyLevel, 'level:', level)
    const response = await learningAPI.checkTestEligible(level)
    console.log('checkTestEligibility - response:', response)
    isTestEligible.value = response.eligible
  } catch (error) {
    console.error('Failed to check test eligibility:', error)
    isTestEligible.value = false
  } finally {
    testEligibilityLoading.value = false
  }
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

onMounted(async () => {
  console.log('onMounted - starting')
  // Refresh user data to get latest level from server
  await authStore.refreshUser()
  console.log('onMounted - after refreshUser')
  loadProgress()
  console.log('onMounted - after loadProgress')
  checkTestEligibility()
  console.log('onMounted - after checkTestEligibility')
})
</script>
