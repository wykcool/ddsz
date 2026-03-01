<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-100 via-purple-100 to-orange-200 flex items-center justify-center p-4">
    <div class="card max-w-md w-full border-4 border-dashed border-primary-300 bg-white/90 backdrop-blur-sm relative">
      <!-- Cute mascot -->
      <div class="text-center mb-6">
        <div class="text-8xl mb-2 inline-block animate-bounce">🐼</div>
      </div>

      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-primary-600 mb-2">儿童识字App</h1>
        <p class="text-gray-600 text-lg">🎓 快乐学习汉字 📝</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label class="block text-gray-700 font-bold mb-2 text-lg flex items-center gap-2">
            <span class="text-2xl">📧</span> 邮箱
          </label>
          <input
            v-model="email"
            type="email"
            class="input-field border-2 border-primary-200 focus:border-primary-400 rounded-xl"
            placeholder="请输入邮箱"
            required
          />
        </div>

        <div>
          <label class="block text-gray-700 font-bold mb-2 text-lg flex items-center gap-2">
            <span class="text-2xl">🔐</span> 密码
          </label>
          <input
            v-model="password"
            type="password"
            class="input-field border-2 border-primary-200 focus:border-primary-400 rounded-xl"
            placeholder="请输入密码"
            required
          />
        </div>

        <div v-if="error" class="text-red-500 text-center font-bold text-lg">
          😕 {{ error }}
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed text-xl py-4 rounded-2xl border-b-4 border-primary-700 active:border-b-0 active:translate-y-1 transition-all"
        >
          <span v-if="isLoading">登录中... 🔄</span>
          <span v-else>登录 🚀</span>
        </button>
      </form>

      <div class="mt-8 text-center">
        <p class="text-gray-600 text-lg">
          还没有账号？
          <router-link to="/register" class="text-primary-600 font-bold hover:underline text-lg">
            立即注册 ✨
          </router-link>
        </p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const error = ref('')
const isLoading = ref(false)

const handleLogin = async () => {
  error.value = ''
  isLoading.value = true

  try {
    await authStore.login({ email: email.value, password: password.value })
    // Set currentStudyLevel to max unlocked level
    const user = authStore.user
    const maxLevel = user?.unlockedLevels ? Math.max(...user.unlockedLevels) : 1
    localStorage.setItem('currentStudyLevel', String(maxLevel))
    // Go to home page
    router.push('/')
  } catch (err) {
    error.value = err.message || '登录失败，请重试'
  } finally {
    isLoading.value = false
  }
}
</script>
