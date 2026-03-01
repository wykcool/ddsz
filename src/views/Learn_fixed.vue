        <!-- Navigation Buttons (Only in normal mode) -->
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

        <!-- Review Complete Dialog (In-page) -->
        <div v-if="showReviewComplete" class="max-w-lg mx-auto card text-center py-8">
