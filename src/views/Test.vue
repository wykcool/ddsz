<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-100">
    <!-- Header -->
    <header class="bg-white shadow-lg border-b-4 border-purple-300 sticky top-0 z-50">
      <button @click="$router.back()" class="absolute left-4 top-4 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200 text-gray-700 rounded-xl transition-colors z-10 border-2 border-purple-200 flex items-center gap-2">
        <span>🔙</span> 返回
      </button>
      <h1 class="text-2xl font-bold text-primary-600 text-center py-4 flex items-center justify-center gap-2">
        <span class="text-3xl">🎯</span> 学习测试
      </h1>
    </header>

    <div class="container mx-auto px-4 py-8 relative z-10">
      <!-- Test Eligibility Check -->
      <div v-if="checkEligibilityLoading" class="flex justify-center items-center min-h-[60vh]">
        <div class="text-2xl text-gray-600">加载中...</div>
      </div>

      <!-- Not Eligible -->
      <div v-else-if="!isEligible" class="text-center max-w-md mx-auto card bg-gradient-to-br from-yellow-50 to-orange-100 border-4 border-dashed border-yellow-300">
        <div class="text-7xl mb-4 animate-bounce">📚</div>
        <h2 class="text-3xl font-bold text-gray-800 mb-4">学的还不够多 😊</h2>
        <p class="text-xl text-gray-600 mb-8">
          测试在完成学习50%后开启，当前进度：{{ eligibilityProgress }}% 📖
        </p>
        <button
          @click="$router.push('/learn')"
          class="btn-primary text-xl py-4 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl"
        >
          <div class="flex items-center gap-2">
            <span class="text-2xl">🚀</span> 去学习
          </div>
        </button>
      </div>

      <!-- Loading Questions -->
      <div v-else-if="isLoading" class="flex justify-center items-center min-h-[60vh]">
        <div class="text-2xl text-gray-600">准备试题中...</div>
      </div>

      <!-- Test Complete -->
      <div v-else-if="isTestComplete" class="max-w-md mx-auto card bg-gradient-to-br from-white via-blue-50 to-purple-50 border-4 border-dashed border-blue-300">
        <div class="text-8xl mb-4 animate-bounce">{{ score === 100 ? '🎉' : '📊' }}</div>
        <h2 class="text-3xl font-bold text-gray-800 mb-4">测试完成！🎊</h2>
        <div class="text-center mb-8">
          <div class="text-6xl font-bold mb-2" :class="score === 100 ? 'text-green-500' : 'text-primary-600'">
            {{ score }}分 🌟
          </div>
          <p class="text-xl text-gray-600 flex items-center justify-center gap-2">
            <span>✅</span> 正确：{{ correctCount }} / {{ totalQuestions }} 题
          </p>
        </div>
        <div class="space-y-4">
          <button
            v-if="!showLevelCompleteDialog"
            @click="startNewTest"
            class="w-full btn-primary text-xl py-4 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl"
          >
            <div class="flex items-center justify-center gap-2">
              <span class="text-2xl">🔄</span> 再测一次
            </div>
          </button>
          <button
            v-if="!showLevelCompleteDialog"
            @click="handleReturnHome"
            class="w-full btn-secondary text-xl py-4 rounded-2xl border-b-4 border-gray-400 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl"
          >
            <div class="flex items-center justify-center gap-2">
              <span class="text-2xl">🏠</span> 返回首页
            </div>
          </button>
        </div>
      </div>

      <!-- Test Questions -->
      <div v-else-if="currentQuestion" class="max-w-2xl mx-auto">
        <!-- Progress -->
        <div class="card mb-6 text-center bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200">
          <div class="flex justify-between items-center mb-3">
            <span class="text-lg text-gray-600 flex items-center gap-2">
              <span class="text-2xl">📝</span> 第 {{ currentQuestionIndex + 1 }} / {{ questions.length }} 题
            </span>
            <span class="text-xl font-bold text-primary-600 flex items-center gap-2">
              <span class="text-2xl">⭐</span> 得分：{{ currentScore }}
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-6 border-2 border-gray-300">
            <div
              class="bg-gradient-to-r from-purple-400 to-pink-500 h-5 rounded-full transition-all duration-500"
              :style="{ width: `${progressPercent}%` }"
            >
            </div>
          </div>
        </div>

        <!-- Audio Button -->
        <div class="card mb-6 text-center bg-gradient-to-br from-yellow-50 to-orange-100">
          <button
            @click="speakCharacter"
            class="btn-primary text-2xl py-8 px-12 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-2xl animate-pulse"
          >
            <div class="flex flex-col items-center gap-2">
              <span class="text-4xl">🔊</span>
              <span>听音辨字</span>
            </div>
          </button>
        </div>

        <!-- Answer Options -->
        <div class="grid grid-cols-5 gap-4 mb-6">
          <button
            v-for="(option, index) in currentQuestion.options"
            :key="index"
            @click="handleAnswer(option)"
            class="btn-secondary text-3xl py-8 rounded-2xl border-2 border-purple-300 hover:border-purple-500 active:scale-95 transition-all"
            :class="{
              'bg-green-100 border-green-500': showResult && option === currentQuestion.char,
              'bg-red-100 border-red-500': showResult && selectedAnswer === option && option !== currentQuestion.char,
              'opacity-50 cursor-not-allowed': showResult
            }"
            :disabled="showResult"
          >
            {{ option }}
          </button>
        </div>

        <!-- Result Message -->
        <div v-if="showResult" class="card text-center border-4 border-dashed animate-scale-in">
          <div
            class="text-4xl font-bold mb-3"
            :class="isCorrect ? 'text-green-500' : 'text-red-500'"
          >
            {{ isCorrect ? '🎉 太棒了！正确！' : '😅 错误，继续加油！' }}
          </div>
          <p v-if="!isCorrect" class="text-xl text-gray-700 flex items-center justify-center gap-2">
            <span class="text-2xl">💡</span> 正确答案是：<span class="font-bold text-primary-600 text-2xl">{{ currentQuestion.char }}</span>
          </p>
          <button
            v-if="!isCorrect"
            @click="nextQuestion"
            class="mt-4 btn-primary text-xl py-4 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all hover:shadow-xl"
          >
            <div class="flex items-center justify-center gap-2">
              <span class="text-2xl">➡️</span> {{ currentQuestionIndex < questions.length - 1 ? '下一题' : '查看结果' }}
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Level Complete Dialog -->
    <div v-if="showLevelCompleteDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="card max-w-md mx-4 bg-gradient-to-br from-yellow-50 to-orange-100 border-4 border-dashed border-yellow-400">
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
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { learningAPI, ttsAPI, userAPI, characterAPI } from '@/api'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const authStore = useAuthStore()

const checkEligibilityLoading = ref(true)
const isEligible = ref(false)
const eligibilityProgress = ref(0)
const isLoading = ref(false)
const questions = ref([])
const currentQuestionIndex = ref(0)
const currentQuestion = computed(() => questions.value[currentQuestionIndex.value] || null)
const currentScore = ref(0)
const showResult = ref(false)
const selectedAnswer = ref('')
const isCorrect = computed(() => selectedAnswer.value === currentQuestion.value?.char)
const userAnswers = ref([])
const isTestComplete = ref(false)
const score = ref(0)
const correctCount = ref(0)
const totalQuestions = ref(10)
const showLevelCompleteDialog = ref(false)

const progressPercent = computed(() => {
  if (questions.value.length === 0) return 0
  return Math.floor((currentQuestionIndex.value / questions.value.length) * 100)
})

const checkEligibility = async () => {
  checkEligibilityLoading.value = true
  try {
    // Get current study level from localStorage
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')

    const response = await learningAPI.checkTestEligible(currentStudyLevel)
    isEligible.value = response.eligible
    eligibilityProgress.value = response.progressPercent
  } catch (error) {
    console.error('Failed to check eligibility:', error)
    isEligible.value = false
  } finally {
    checkEligibilityLoading.value = false
  }
}

const loadQuestions = async () => {
  isLoading.value = true
  try {
    // Get current study level from localStorage
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')

    const response = await learningAPI.generateTestQuestions(currentStudyLevel)
    questions.value = response.questions
    currentQuestionIndex.value = 0
    currentScore.value = 0
    userAnswers.value = []
    selectedAnswer.value = ''
    showResult.value = false
    isTestComplete.value = false
  } catch (error) {
    console.error('Failed to load questions:', error)
  } finally {
    isLoading.value = false
  }
}

const handleAnswer = (answer) => {
  if (showResult.value) return

  selectedAnswer.value = answer
  showResult.value = true

  // Save user answer for this question
  userAnswers.value[currentQuestionIndex.value] = answer

  if (isCorrect.value) {
    currentScore.value += 11 // 11 points per question
    // Auto advance to next question after showing result
    setTimeout(() => {
      nextQuestion()
    }, 1000)
  }
}

const nextQuestion = () => {
  if (currentQuestionIndex.value < questions.value.length - 1) {
    currentQuestionIndex.value++
    selectedAnswer.value = ''
    showResult.value = false
  } else {
    completeTest()
  }
}

const completeTest = async () => {
  try {
    // Refresh user data to get latest level before submitting
    await authStore.refreshUser()
    const user = authStore.user

    // Get current study level from localStorage
    const currentStudyLevel = parseInt(localStorage.getItem('currentStudyLevel') || '1')

    const finalAnswers = questions.value.map((q, idx) => ({
      ...q,
      userAnswer: userAnswers.value[idx] || '',
      correctAnswer: q.char,
      isCorrect: userAnswers.value[idx] === q.char
    }))

    console.log('Submitting test:', {
      level: currentStudyLevel,
      questionsCount: finalAnswers.length,
      answers: finalAnswers.map(a => ({ char: a.char, userAnswer: a.userAnswer, isCorrect: a.isCorrect }))
    })

    const response = await learningAPI.submitTest({
      level: currentStudyLevel,
      questions: finalAnswers
    })

    score.value = response.score
    correctCount.value = response.correctAnswers
    totalQuestions.value = response.totalQuestions
    isTestComplete.value = true

    // Refresh user data to get updated test score
    await authStore.refreshUser()

    // Check if can enter next level immediately after test
    const progressResponse = await userAPI.getProgress(currentStudyLevel)
    const learningComplete = progressResponse.progress.progressPercent === 100
    const totalTestScore = progressResponse.progress.levelTotalTestScore || 0

    if (learningComplete && totalTestScore >= 100) {
      showLevelCompleteDialog.value = true
    }
  } catch (error) {
    console.error('Failed to submit test:', error)
  }
}

const speakCharacter = async () => {
  if (!currentQuestion.value) return
  try {
    const response = await ttsAPI.speak(currentQuestion.value.char)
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

const startNewTest = () => {
  loadQuestions()
}

const handleReturnHome = async () => {
  // Check if user completed all learning and got 100 total score on test
  const user = authStore.user
  try {
    // Get current study level from localStorage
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

const enterNextLevel = async () => {
  try {
    await learningAPI.unlockLevel()
    await authStore.refreshUser()
    // Update currentStudyLevel to the new level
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

onMounted(async () => {
  // Refresh user data to get latest level
  await authStore.refreshUser()
  checkEligibility()
  // Only load questions if eligible
  if (isEligible.value) {
    loadQuestions()
  }
})

// Watch for eligibility to change and load questions
const watchEligibility = () => {
  if (isEligible.value && questions.value.length === 0) {
    loadQuestions()
  }
}

// Simple watcher implementation
let eligibilityWatcher = setInterval(() => {
  if (!checkEligibilityLoading.value && isEligible.value && questions.value.length === 0) {
    loadQuestions()
    clearInterval(eligibilityWatcher)
  }
}, 500)
</script>
