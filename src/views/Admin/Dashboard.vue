<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Admin Header -->
    <header class="bg-primary-600 text-white shadow-lg relative">
      <router-link to="/" class="absolute left-4 top-4 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors z-10">
        ← 返回首页
      </router-link>
      <h1 class="text-2xl font-bold text-center py-4">管理后台</h1>
      <nav class="flex justify-center gap-4 mt-2 pb-2">
        <router-link to="/admin/users" class="text-sm hover:text-primary-200">用户管理</router-link>
        <router-link to="/admin/characters" class="text-sm hover:text-primary-200">字库管理</router-link>
        <router-link to="/admin/tts" class="text-sm hover:text-primary-200">TTS配置</router-link>
      </nav>
    </header>

    <div class="container mx-auto px-4 py-8">
      <div v-if="isLoading" class="flex justify-center items-center min-h-[60vh]">
        <div class="text-2xl text-gray-600">加载中...</div>
      </div>

      <div v-else>
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div class="card bg-gradient-to-br from-blue-500 to-blue-600 text-white text-center">
            <div class="text-4xl font-bold">{{ stats.totalUsers }}</div>
            <div class="text-xl">总用户数</div>
          </div>
          <div class="card bg-gradient-to-br from-green-500 to-green-600 text-white text-center">
            <div class="text-4xl font-bold">{{ stats.totalCharacters }}</div>
            <div class="text-xl">汉字总数</div>
          </div>
          <div class="card bg-gradient-to-br from-purple-500 to-purple-600 text-white text-center">
            <div class="text-4xl font-bold">{{ stats.totalLearningRecords }}</div>
            <div class="text-xl">学习记录</div>
          </div>
          <div class="card bg-gradient-to-br from-orange-500 to-orange-600 text-white text-center">
            <div class="text-4xl font-bold">{{ stats.activeUsersToday }}</div>
            <div class="text-xl">今日活跃</div>
          </div>
        </div>

        <!-- Level Distribution -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-4">用户级别分布</h3>
          <div class="space-y-2">
            <div
              v-for="item in stats.levelDistribution"
              :key="item._id"
              class="flex items-center"
            >
              <span class="w-16 text-lg font-bold">第{{ item._id }}级</span>
              <div class="flex-1 bg-gray-200 rounded-full h-6 mx-4">
                <div
                  class="bg-primary-500 h-6 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  :style="{ width: `${(item.count / stats.totalUsers) * 100}%` }"
                >
                  {{ item.count }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="card">
          <h3 class="text-2xl font-bold text-gray-800 mb-4">最近活动</h3>
          <div class="space-y-3">
            <div
              v-for="activity in stats.recentActivity"
              :key="activity._id"
              class="flex items-center justify-between bg-gray-50 p-4 rounded-xl"
            >
              <div>
                <span class="font-bold">{{ activity.userId?.nickname || activity.userId?.username }}</span>
                <span class="text-gray-600 mx-2">测试了汉字</span>
                <span class="font-bold text-primary-600">{{ activity.char }}</span>
              </div>
              <div class="text-sm text-gray-500">
                {{ formatDate(activity.lastTestedAt) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminAPI } from '@/api'

const stats = ref({
  totalUsers: 0,
  totalCharacters: 0,
  totalLearningRecords: 0,
  activeUsersToday: 0,
  levelDistribution: [],
  recentActivity: []
})
const isLoading = ref(false)

const loadDashboard = async () => {
  isLoading.value = true
  try {
    const response = await adminAPI.getDashboard()
    stats.value = response.stats
  } catch (error) {
    console.error('Failed to load dashboard:', error)
  } finally {
    isLoading.value = false
  }
}

const formatDate = (date) => {
  const d = new Date(date)
  return `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

onMounted(() => {
  loadDashboard()
})
</script>
