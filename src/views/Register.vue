<template>
  <div class="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-200 flex items-center justify-center p-4">
    <div class="card max-w-md w-full border-4 border-dashed border-purple-300 bg-white/90 backdrop-blur-sm relative">
      <!-- Cute mascot -->
      <div class="text-center mb-6">
        <div class="text-8xl mb-2 inline-block animate-bounce">🐰</div>
      </div>

      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-purple-600 mb-2">儿童识字App</h1>
        <p class="text-gray-600 text-lg">🎉 注册新账号 🎊</p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-6">
        <div>
          <label class="block text-gray-700 font-bold mb-2 text-lg flex items-center gap-2">
            <span class="text-2xl">👤</span> 用户名
          </label>
          <input
            v-model="username"
            type="text"
            class="input-field border-2 border-purple-200 focus:border-purple-400 rounded-xl"
            placeholder="3-20个字符"
            required
          />
        </div>

        <div>
          <label class="block text-gray-700 font-bold mb-2 text-lg flex items-center gap-2">
            <span class="text-2xl">📧</span> 邮箱
          </label>
          <input
            v-model="email"
            type="email"
            class="input-field border-2 border-purple-200 focus:border-purple-400 rounded-xl"
            placeholder="请输入邮箱"
            required
          />
        </div>

        <div>
          <label class="block text-gray-700 font-bold mb-2 text-lg flex items-center gap-2">
            <span class="text-2xl">🔑</span> 密码
          </label>
          <input
            v-model="password"
            type="password"
            class="input-field border-2 border-purple-200 focus:border-purple-400 rounded-xl"
            placeholder="至少6个字符"
            required
          />
        </div>

        <div>
          <label class="block text-gray-700 font-bold mb-2 text-lg flex items-center gap-2">
            <span class="text-2xl">💝</span> 昵称（可选）
          </label>
          <input
            v-model="nickname"
            type="text"
            class="input-field border-2 border-purple-200 focus:border-purple-400 rounded-xl"
            placeholder="孩子的昵称"
          />
        </div>

        <div v-if="error" class="text-red-500 text-center font-bold text-lg">
          😕 {{ error }}
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed text-xl py-4 rounded-2xl border-b-4 border-purple-700 active:border-b-0 active:translate-y-1 transition-all"
        >
          <span v-if="isLoading">注册中... 🔄</span>
          <span v-else>注册 ✨</span>
        </button>
      </form>

      <div class="mt-8 text-center">
        <p class="text-gray-600 text-lg">
          已有账号？
          <router-link to="/login" class="text-purple-600 font-bold hover:underline text-lg">
            立即登录 🚀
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

const username = ref('')
const email = ref('')
const password = ref('')
const nickname = ref('')
const error = ref('')
const isLoading = ref(false)

const handleRegister = async () => {
  error.value = ''
  isLoading.value = true

  try {
    await authStore.register({
      username: username.value,
      email: email.value,
      password: password.value,
      nickname: nickname.value || username.value
    })
    router.push('/')
  } catch (err) {
    error.value = err.message || '注册失败，请重试'
  } finally {
    isLoading.value = false
  }
}
</script>
