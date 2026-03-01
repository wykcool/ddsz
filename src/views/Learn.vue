<template>
  <div class="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-100">
    <!-- Header -->
    <header class="bg-white shadow-lg border-b-4 border-green-300 sticky top-0 z-50">
      <button @click="$router.back()" class="absolute left-4 top-4 px-4 py-2 bg-gradient-to-r from-green-100 to-blue-100 hover:from-green-200 hover:to-blue-200 text-gray-700 rounded-xl transition-colors z-10 border-2 border-green-200 flex items-center gap-2">
        <span>🔙</span> 返回
      </button>
      <h1 class="text-2xl font-bold text-primary-600 text-center py-4 flex items-center justify-center gap-2">
        <span class="text-3xl">📖</span> 开始学习
      </h1>
    </header>

    <div class="container mx-auto px-4 py-8 relative z-10">
      <!-- Loading -->
      <div v-if="isLoading" class="flex justify-center items-center min-h-[60vh]">
        <div class="text-2xl text-gray-600">加载中...</div>
      </div>

      <!-- Level Complete - All characters learned -->
      <div v-else-if="isComplete" class="text-center max-w-md mx-auto card">
        <div class="text-6xl mb-4">🎉</div>
        <h2 class="text-3xl font-bold text-gray-800 mb-4">恭喜！</h2>
        <p class="text-xl text-gray-600 mb-8">
          你已经学完本级全部内容，赶紧去测试一下吧
        </p>
        <div class="space-y-4">
          <button
            @click="$router.push('/test')"
            class="btn-primary text-xl"
          >
            去测试
          </button>
          <button
            @click="handleReturnHome"
            class="btn-secondary text-xl"
          >
            返回首页
          </button>
        </div>
      </div>

      <!-- Unknown Characters Prompt -->
      <div v-else-if="showUnknownPrompt" class="text-center max-w-md mx-auto card">
        <div class="text-6xl mb-4">📚</div>
        <h2 class="text-2xl font-bold text-gray-800 mb-4">还有不认识的字</h2>
        <p class="text-xl text-gray-600 mb-4">
          你有 {{ unknownChars.length }} 个字不认识，要继续学习吗？
        </p>
        <div class="space-y-4">
          <button
            @click="startReview"
            class="btn-primary text-xl"
          >
            继续学习
          </button>
          <button
            @click="$router.push('/')"
            class="btn-secondary text-xl"
          >
            返回首页
          </button>
        </div>
      </div>

      <!-- Character Learning -->
      <div v-else-if="currentCharacter" class="max-w-lg mx-auto">
        <!-- Review Mode Indicator -->
        <div v-if="isReviewMode" class="mb-4 text-center">
          <div class="inline-block bg-gradient-to-r from-orange-100 to-yellow-100 text-orange-700 px-6 py-3 rounded-full text-lg font-bold border-2 border-orange-300 animate-pulse">
            🔁 复习不认识的字 ({{ reviewUnknownProgress }}/{{ unknownChars.length }})
          </div>
        </div>

        <!-- Character Display -->
        <div class="card text-center mb-6 py-4 bg-gradient-to-br from-white via-green-50 to-blue-50 border-4 border-dashed border-green-300">
          <div :key="currentCharacter.id" class="text-[200px] font-bold text-primary-600 flex items-center justify-center mx-auto animate-scale-in">
            {{ currentCharacter.char }}
          </div>
        </div>

        <!-- Audio and Detail Buttons -->
        <div class="grid grid-cols-2 gap-4 mb-6">
          <button
            @click="speakCharacter"
            class="btn-primary text-xl py-4 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl"
          >
            <div class="flex items-center justify-center gap-2">
              <span class="text-2xl">🔊</span>
              <span>朗读</span>
            </div>
          </button>
          <button
            @click="goToDetail"
            class="btn-primary text-xl py-4 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl"
          >
            <div class="flex items-center justify-center gap-2">
              <span class="text-2xl">📝</span>
              <span>文字详情</span>
            </div>
          </button>
        </div>

        <!-- Action Buttons -->
        <div class="grid grid-cols-2 gap-4 mb-6">
          <button
            @click="markAsLearned"
            class="btn-success text-xl py-4 rounded-2xl border-b-4 border-success-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl"
          >
            <div class="flex items-center justify-center gap-2">
              <span class="text-2xl">✓</span>
              <span>学会了</span>
            </div>
          </button>
          <button
            @click="markAsUnknown"
            class="bg-gray-400 hover:bg-gray-500 text-white text-xl py-4 rounded-xl border-b-4 border-gray-600 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl"
          >
            <div class="flex items-center justify-center gap-2">
              <span class="text-2xl">✗</span>
              <span>不认识</span>
            </div>
          </button>
        </div>

        <!-- Progress Info -->
        <div class="card mb-6 text-center py-6">
          <div class="text-lg text-gray-600">
            {{ isReviewMode ? '复习进度' : '学习进度' }}：{{ isReviewMode ? reviewUnknownProgress : currentIndex }} / {{ isReviewMode ? unknownChars.length : totalInLevel }}
          </div>
          <div class="mt-2 w-full bg-gray-200 rounded-full h-4">
            <div
              class="bg-gradient-to-r from-primary-400 to-orange-500 h-4 rounded-full transition-all duration-500"
              :style="{ width: `${progressPercent}%` }"
            >
            </div>
          </div>
        </div>

        <!-- Navigation Buttons (Normal mode) -->
        <div v-if="!isReviewMode" class="grid grid-cols-2 gap-4 mb-6">
          <button
            @click="previousCharacter"
            :disabled="currentIndex === 0"
            class="btn-secondary text-xl py-6"
            :class="{ 'opacity-50 cursor-not-allowed': currentIndex === 0 }"
          >
            ← 上一个
          </button>
          <button
            @click="nextCharacter"
            class="btn-primary text-xl py-6"
          >
            下一个 →
          </button>
        </div>

        <!-- Navigation Buttons (Review mode) -->
        <div v-if="isReviewMode" class="grid grid-cols-2 gap-4 mb-6">
          <button
            @click="previousReviewCharacter"
            :disabled="reviewUnknownProgress === 0"
            class="btn-secondary text-xl py-6"
            :class="{ 'opacity-50 cursor-not-allowed': reviewUnknownProgress === 0 }"
          >
            ← 上一个
          </button>
          <button
            @click="nextReviewCharacter"
            class="btn-primary text-xl py-6"
          >
            下一个 →
          </button>
        </div>

        <!-- Review Complete Dialog (In-page) -->
        <div v-if="showReviewComplete" class="max-w-lg mx-auto card text-center py-8">
          <div class="text-6xl mb-4">🎉</div>
          <h2 class="text-3xl font-bold text-gray-800 mb-4">复习完成！</h2>
          <p class="text-xl text-gray-600 mb-4">
            你已经学完本级全部内容
          </p>
          <div class="space-y-4">
            <button
              @click="$router.push('/test')"
              class="btn-primary text-xl"
            >
              去测试
            </button>
            <button
              @click="$router.push('/')"
              class="btn-secondary text-xl"
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Level Complete Dialog -->
    <div v-if="showLevelCompleteDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="card max-w-md mx-4 bg-gradient-to-br from-green-50 to-blue-100 border-4 border-dashed border-green-300">
        <div class="text-center">
          <div class="text-8xl mb-4">🎉🎊🏆</div>
          <h2 class="text-3xl font-bold text-gray-800 mb-4">恭喜完成！🌟</h2>
          <p class="text-xl text-gray-600 mb-8">
            您已完成本级全部学习和测试，是否进入下一级？✨
          </p>
          <div class="space-y-4">
            <button
              @click="enterNextLevel"
              class="w-full btn-primary text-xl py-4 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-2xl"
            >
              <div class="flex items-center justify-center gap-2">
                <span class="text-2xl">🚀</span> 是，进入下一级
              </div>
            </button>
            <button
              @click="cancelEnterNextLevel"
              class="w-full btn-secondary text-xl py-4 rounded-2xl border-b-4 border-gray-400 active:border-b-0 active:translate-y-1 transition-all hover:shadow-2xl"
            >
              <div class="flex items-center justify-center gap-2">
                <span class="text-2xl">📚</span> 否，留本级
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRouter } from 'vue-router'
import { characterAPI, learningAPI, ttsAPI, userAPI } from '@/api'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const authStore = useAuthStore()

const currentCharacter = ref(null)
const isLoading = ref(false)
const isComplete = ref(false)
const currentIndex = ref(0)
const totalInLevel = ref(0)
const startTime = ref(Date.now())

// Review mode state
const showUnknownPrompt = ref(false)
const isReviewMode = ref(false)
const unknownChars = ref([])
const reviewUnknownProgress = ref(0)
const showReviewComplete = ref(false)
const showLevelCompleteDialog = ref(false)

const progressPercent = computed(() => {
  if (isReviewMode.value) {
    if (unknownChars.value.length === 0) return 0
    return Math.floor((reviewUnknownProgress.value / unknownChars.value.length) * 100)
  } else {
    if (totalInLevel.value === 0) return 0
    return Math.floor((currentIndex.value / totalInLevel.value) * 100)
  }
})

const loadCharacter = async () => {
  isLoading.value = true
  try {
    // Get current study level from localStorage
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')
    console.log('loadCharacter - currentStudyLevel:', currentStudyLevel)

    const response = await learningAPI.continueLearning(currentStudyLevel)
    console.log('loadCharacter - response:', response)

    if (response.completed) {
      console.log('loadCharacter - level completed, checking unknown chars')
      // Check for unknown characters
      const unknownResponse = await learningAPI.getUnknownChars(currentStudyLevel)
      console.log('loadCharacter - unknownResponse:', unknownResponse)

      if (unknownResponse.success && unknownResponse.unknownChars.length > 0) {
        // Show prompt to review unknown characters
        unknownChars.value = unknownResponse.unknownChars
        showUnknownPrompt.value = true
        isComplete.value = false
        isReviewMode.value = false
        showReviewComplete.value = false
        reviewUnknownProgress.value = 0
        currentCharacter.value = null
        console.log('loadCharacter - showing unknown prompt with', unknownChars.value.length, 'unknown chars')
      } else {
        // No unknown chars, show completion
        isComplete.value = true
        showUnknownPrompt.value = false
        isReviewMode.value = false
        showReviewComplete.value = false
        unknownChars.value = []
        currentCharacter.value = null
        console.log('loadCharacter - showing completion message')
      }
    } else {
      isComplete.value = false
      showUnknownPrompt.value = false
      isReviewMode.value = false
      showReviewComplete.value = false
      currentCharacter.value = response.character
      currentIndex.value = response.character.currentIndex || 0

      // Get total count for this level
      const totalResponse = await characterAPI.getByLevel(currentStudyLevel, { page: 1, limit: 500 })
      totalInLevel.value = totalResponse.pagination?.total || 100
    }
  } catch (error) {
    console.error('Failed to load character:', error)
  } finally {
    isLoading.value = false
  }
}

const startReview = async () => {
  isReviewMode.value = true
  reviewUnknownProgress.value = 0
  showUnknownPrompt.value = false
  await loadNextUnknownChar()
}

const loadNextUnknownChar = async () => {
  console.log('loadNextUnknownChar - progress:', reviewUnknownProgress.value, 'total:', unknownChars.value.length)

  if (reviewUnknownProgress.value >= unknownChars.value.length) {
    // Review complete - check if there are still unknown characters
    console.log('loadNextUnknownChar - review cycle complete, checking for remaining unknown chars')
    isReviewMode.value = false
    showReviewComplete.value = false
    reviewUnknownProgress.value = 0
    currentCharacter.value = null
    // Check again if there are still unknown characters
    await checkUnknownCharacters()
    return
  }

  const charInfo = unknownChars.value[reviewUnknownProgress.value]
  console.log('loadNextUnknownChar - loading char:', charInfo)

  const response = await characterAPI.getById(charInfo.id)
  if (response.success && response.character) {
    currentCharacter.value = response.character
    // Update current index for display
    currentIndex.value = reviewUnknownProgress.value
  }
}

const previousReviewCharacter = async () => {
  if (reviewUnknownProgress.value === 0) return
  reviewUnknownProgress.value--
  await loadNextUnknownChar()
}

const nextReviewCharacter = async () => {
  if (reviewUnknownProgress.value >= unknownChars.value.length) return
  await loadNextUnknownChar()
}

const markAsLearned = async () => {
  if (!currentCharacter.value) return
  try {
    await learningAPI.markProgress(currentCharacter.value.id, {
      char: currentCharacter.value.char
    })
    if (isReviewMode.value) {
      reviewUnknownProgress.value++
      await loadNextUnknownChar()
    } else {
      await nextCharacter()
    }
  } catch (error) {
    console.error('Failed to mark as learned:', error)
  }
}

const markAsUnknown = async () => {
  if (!currentCharacter.value) return
  try {
    if (isReviewMode.value) {
      // In review mode, just skip to next character without changing status
      reviewUnknownProgress.value++
      await loadNextUnknownChar()
    } else {
      // In normal mode, mark as unknown
      await learningAPI.record({
        charId: currentCharacter.value.id,
        status: 'unknown'
      })
      await nextCharacter()
    }
  } catch (error) {
    console.error('Failed to mark as unknown:', error)
  }
}

const nextCharacter = async () => {
  await loadCharacter()
}

const previousCharacter = async () => {
  if (currentIndex.value === 0) return
  try {
    await authStore.refreshUser()
    const user = authStore.user
    const prevIndex = currentIndex.value - 1
    const response = await characterAPI.getBySequence(user.level, {
      start: prevIndex,
      limit: 1
    })
    if (response.success && response.characters.length > 0) {
      currentCharacter.value = response.characters[0]
      currentIndex.value = prevIndex
    }
  } catch (error) {
    console.error('Failed to load previous character:', error)
  }
}

const goToDetail = () => {
  if (!currentCharacter.value) return
  router.push(`/character/${currentCharacter.value.id}`)
}

const speakCharacter = async () => {
  if (!currentCharacter.value) return
  try {
    const response = await ttsAPI.speak(currentCharacter.value.char)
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

const checkUnknownCharacters = async () => {
  isLoading.value = true
  try {
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')
    const unknownResponse = await learningAPI.getUnknownChars(currentStudyLevel)
    console.log('checkUnknownCharacters - unknownResponse:', unknownResponse)

    if (unknownResponse.success && unknownResponse.unknownChars.length > 0) {
      // Still have unknown characters, show prompt
      unknownChars.value = unknownResponse.unknownChars
      showUnknownPrompt.value = true
      isReviewMode.value = false
      showReviewComplete.value = false
      console.log('checkUnknownCharacters - still have', unknownChars.value.length, 'unknown chars')
    } else {
      // All characters learned, check if can enter next level
      await checkAndShowLevelComplete()
    }
  } catch (error) {
    console.error('Failed to check unknown characters:', error)
  } finally {
    isLoading.value = false
  }
}

const checkAndShowLevelComplete = async () => {
  try {
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')
    const progressResponse = await userAPI.getProgress(currentStudyLevel)
    const learningComplete = progressResponse.progress.progressPercent === 100
    const totalTestScore = progressResponse.progress.levelTotalTestScore || 0

    if (learningComplete && totalTestScore >= 100) {
      // Show level complete dialog
      isComplete.value = false
      showUnknownPrompt.value = false
      isReviewMode.value = false
      showReviewComplete.value = false
      unknownChars.value = []
      showLevelCompleteDialog.value = true
      console.log('checkAndShowLevelComplete - showing level complete dialog')
    } else {
      // Show completion without next level prompt
      isComplete.value = true
      showUnknownPrompt.value = false
      isReviewMode.value = false
      showReviewComplete.value = false
      unknownChars.value = []
      console.log('checkAndShowLevelComplete - showing completion message')
    }
  } catch (error) {
    console.error('Failed to check level completion:', error)
    // Fallback to showing completion
    isComplete.value = true
    showUnknownPrompt.value = false
    isReviewMode.value = false
    showReviewComplete.value = false
    unknownChars.value = []
  }
}

const enterNextLevel = async () => {
  try {
    await learningAPI.unlockLevel()
    await authStore.refreshUser()
    localStorage.setItem('currentStudyLevel', String(authStore.user.level))
    showLevelCompleteDialog.value = false
    router.push('/')
  } catch (error) {
    console.error('Failed to unlock next level:', error)
    alert(error.message || '进入下一级失败')
  }
}

const cancelEnterNextLevel = async () => {
  try {
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')
    await learningAPI.unlockLevelOnly(currentStudyLevel)
    await authStore.refreshUser()
    showLevelCompleteDialog.value = false
    router.push('/')
  } catch (error) {
    console.error('Failed to unlock next level only:', error)
    alert(error.message || '解锁下一级失败')
  }
}

const handleReturnHome = async () => {
  try {
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')
    const progressResponse = await userAPI.getProgress(currentStudyLevel)
    const learningComplete = progressResponse.progress.progressPercent === 100
    const totalTestScore = progressResponse.progress.levelTotalTestScore || 0

    if (learningComplete && totalTestScore >= 100) {
      showLevelCompleteDialog.value = true
    } else {
      router.push('/')
    }
  } catch (error) {
    console.error('Failed to check completion status:', error)
    router.push('/')
  }
}

onMounted(async () => {
  startTime.value = Date.now()
  await loadCharacter()
})

onBeforeUnmount(async () => {
  try {
    // Get current study level from localStorage
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')

    // Get progress to check if level is completed
    try {
      const progressResponse = await userAPI.getProgress(currentStudyLevel)
      const progressPercent = progressResponse.progress.progressPercent || 0

      // Only record time if level is not completed (less than 100%)
      if (progressPercent < 100) {
        const endTime = Date.now()
        const durationMinutes = (endTime - startTime.value) / (1000 * 60)
        if (durationMinutes >= 0) {
          await learningAPI.recordLearningTime(durationMinutes, currentStudyLevel)
        }
      }
    } catch (error) {
      console.error('Failed to record learning time:', error)
    }
  } catch (error) {
    console.error('Error in onBeforeUnmount:', error)
  }
})
</script>
