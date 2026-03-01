<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-50 to-orange-100">
    <!-- Header -->
    <header class="bg-white shadow-md relative">
      <button @click="$router.back()" class="absolute left-4 top-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors z-10">
        ← 返回
      </button>
      <h1 class="text-2xl font-bold text-primary-600 text-center py-4">开始学习</h1>
    </header>

    <div class="container mx-auto px-4 py-8">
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
            @click="$router.push('/')"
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
          <div class="inline-block bg-orange-100 text-orange-700 px-6 py-2 rounded-full text-lg font-bold">
            🔁 复习不认识的字 ({{ reviewUnknownProgress + 1 }}/{{ unknownChars.length }})
          </div>
        </div>

        <!-- Character Display -->
        <div class="card text-center mb-6 py-4">
          <div class="text-[200px] font-bold text-primary-600 flex items-center justify-center mx-auto">
            {{ currentCharacter.char }}
          </div>
        </div>

        <!-- Audio and Detail Buttons -->
        <div class="grid grid-cols-2 gap-4 mb-6">
          <button
            @click="speakCharacter"
            class="btn-primary text-xl py-6"
          >
            🔊 朗读
          </button>
          <button
            @click="goToDetail"
            class="btn-primary text-xl py-6"
          >
            📝 文字详情
          </button>
        </div>

        <!-- Action Buttons -->
        <div class="grid grid-cols-4 gap-4 mb-6">
          <button
            @click="markAsLearned"
            class="btn-success text-xl py-6"
          >
            ✓ 学会了
          </button>
          <button
            @click="markAsUnknown"
            class="bg-gray-400 hover:bg-gray-500 text-white text-xl py-6 rounded-xl"
          >
            ✗ 不认识
          </button>
          <button
            v-if="isReviewMode"
            @click="previousReviewCharacter"
            :disabled="reviewUnknownProgress === 0"
            class="btn-secondary text-xl py-6"
            :class="{ 'opacity-50 cursor-not-allowed': reviewUnknownProgress === 0 }"
          >
            ← 上一个
          </button>
          <button
            v-if="isReviewMode"
            @click="nextReviewCharacter"
            class="btn-primary text-xl py-6"
          >
            下一个 →
          </button>
        </div>

        <!-- Progress Info -->
        <div class="card mb-6 text-center py-6">
          <div class="text-lg text-gray-600">
            {{ isReviewMode ? '复习进度' : '学习进度' }}：{{ currentIndex + 1 }} / {{ totalInLevel }}
          </div>
          <div class="mt-2 w-full bg-gray-200 rounded-full h-4">
            <div
              class="bg-gradient-to-r from-primary-400 to-orange-500 h-4 rounded-full transition-all duration-500"
              :style="{ width: `${progressPercent}%` }"
            >
            </div>
          </div>
        </div>

        <!-- Navigation Buttons (Only in normal mode) -->
        <div v-if="!isReviewMode" class="grid grid-cols-2 gap-4 mb-6">
          <button
            @click="previousCharacter"
            :disabled="currentIndex === 0"
            class="btn-secondary text-xl py-6"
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
</template>
