<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-50 to-orange-100 pb-8">
    <!-- Header -->
    <header class="bg-white shadow-md sticky top-0 z-50">
      <button @click="$router.back()" class="absolute left-4 top-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors z-10">
        ← 返回
      </button>
      <button @click="handleLogout" class="absolute right-4 top-4 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors z-10">
        退出
      </button>
      <h1 class="text-2xl font-bold text-primary-600 text-center py-4">用户设置</h1>
    </header>

    <div class="container mx-auto px-4 py-8">
      <div v-if="isLoading" class="flex justify-center items-center min-h-[60vh]">
        <div class="text-2xl text-gray-600">加载中...</div>
      </div>

      <div v-else class="max-w-2xl mx-auto">
        <!-- User Info Card -->
        <div class="card mb-8 text-center">
          <div class="w-24 h-24 bg-gradient-to-br from-primary-400 to-orange-500 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg mx-auto">
            {{ user.nickname?.[0] || user.username[0] }}
          </div>
          <div class="mt-4">
            <h2 class="text-3xl font-bold text-gray-800">{{ user.nickname || user.username }}</h2>
            <p class="text-xl text-gray-600">{{ user.email }}</p>
          </div>
        </div>

        <!-- Account Info -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-6">账号信息</h3>
          <div class="space-y-3">
            <div class="flex justify-between py-2 border-b border-gray-200">
              <span class="text-gray-600">用户名</span>
              <span class="text-gray-800 font-bold">{{ user.username }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-200">
              <span class="text-gray-600">昵称</span>
              <span class="text-gray-800">{{ user.nickname || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-200">
              <span class="text-gray-600">邮箱</span>
              <span class="text-gray-800">{{ user.email }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-600">注册时间</span>
              <span class="text-gray-600">{{ formatDate(user.createdAt) }}</span>
            </div>
          </div>
        </div>

        <!-- Learning Stats -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-6">学习统计</h3>
          <div class="grid grid-cols-2 gap-4">
            <div class="text-center p-4 bg-blue-50 rounded-lg">
              <div class="text-4xl font-bold text-blue-600">{{ user.totalLearned || 0 }}</div>
              <div class="text-gray-600">总学字数</div>
            </div>
            <div class="text-center p-4 bg-green-50 rounded-lg">
              <div class="text-4xl font-bold text-green-600">{{ user.unlockedLevels?.length || 0 }}</div>
              <div class="text-gray-600">已解锁级别</div>
            </div>
          </div>
        </div>

        <!-- Avatar Upload -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-6">头像设置</h3>
          <div class="flex flex-col items-center gap-6">
            <!-- Current Avatar -->
            <div class="relative">
              <div class="w-32 h-32 bg-gradient-to-br from-primary-400 to-orange-500 rounded-full flex items-center justify-center overflow-hidden">
                <img
                  v-if="avatarUrl"
                  :src="avatarUrl"
                  :alt="user.nickname || user.username"
                  class="w-full h-full object-cover"
                />
                <div v-else class="text-white text-4xl font-bold">
                  {{ user.nickname?.[0] || user.username[0] }}
                </div>
              </div>
            </div>

            <!-- Upload Form -->
            <div class="flex-1">
              <div class="text-center">
                <input
                  ref="avatarInput"
                  type="file"
                  accept="image/*"
                  @change="handleAvatarChange"
                  class="hidden"
                />
                <button
                  @click="$refs.avatarInput.click()"
                  :disabled="isUploading"
                  class="btn-secondary py-2 px-4"
                >
                  {{ isUploading ? '上传中...' : '选择头像' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Change Password -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-6">修改密码</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-gray-700 font-bold mb-2">当前密码</label>
              <input
                type="password"
                :value="currentPassword"
                @input="currentPassword = $event.target.value"
                class="input-field"
                placeholder="输入当前密码"
              />
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">新密码</label>
              <input
                type="password"
                v-model="newPassword"
                class="input-field"
                placeholder="输入新密码（至少6位）"
              />
            </div>
            <div>
              <label class="block text-gray-700 font-bold mb-2">确认新密码</label>
              <input
                type="password"
                v-model="confirmPassword"
                class="input-field"
                placeholder="再次输入新密码"
              />
            </div>
            <button
              @click="changePassword"
              :disabled="isSaving || !formValid"
              class="btn-primary w-full"
            >
              {{ isSaving ? '保存中...' : '保存密码' }}
            </button>
          </div>
        </div>

        <!-- Change Nickname -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-6">修改昵称</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-gray-700 font-bold mb-2">新昵称</label>
              <input
                type="text"
                v-model="newNickname"
                class="input-field"
                placeholder="输入新昵称"
              />
            </div>
            <button
              @click="changeNickname"
              :disabled="isSaving || !newNickname.trim()"
              class="btn-success w-full"
            >
              {{ isSaving ? '保存中...' : '保存昵称' }}
            </button>
          </div>
        </div>

        <!-- Actions -->
        <div class="card mb-8">
          <h3 class="text-2xl font-bold text-gray-800 mb-6">操作</h3>
          <div class="space-y-3">
            <button @click="$router.push('/learned-chars?simple=false')" class="btn-secondary w-full">
              📚 所有已学汉字
            </button>
            <button @click="showConfirm = true" class="btn-secondary w-full">
              🗑 清除学习数据
            </button>
            <button @click="handleLogout" class="btn-secondary w-full">
              🚪 退出登录
            </button>
          </div>
        </div>

        <!-- Version Info -->
        <div class="card text-center">
          <p class="text-gray-500">儿童识字 App v1.0.0</p>
        </div>
      </div>
    </div>

    <!-- Clear Data Confirm Modal -->
    <div v-if="showConfirm" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="showConfirm = false">
      <div class="card max-w-md w-full mx-4 p-6" @click.stop>
        <h3 class="text-2xl font-bold text-gray-800 mb-4">确认清除学习数据</h3>
        <p class="text-lg text-gray-600 mb-6">
          此操作将清除您所有的学习记录、已学汉字和等级进度，且<span class="text-red-600 font-bold">无法恢复</span>！
        </p>
        <div class="flex gap-4">
          <button @click="showConfirm = false" class="btn-secondary flex-1">
            取消
          </button>
          <button @click="clearData" class="bg-red-500 hover:bg-red-600 text-white flex-1 font-bold">
            确认清除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { authAPI, userAPI } from '@/api'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const user = computed(() => authStore.user)
const isLoading = ref(false)
const isSaving = ref(false)
const showConfirm = ref(false)
const isUploading = ref(false)
const avatarInput = ref(null)

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

// Get full avatar URL with server address
const avatarUrl = computed(() => {
  if (!user.value.avatar) return ''
  // If avatar already has full URL, return as is
  if (user.value.avatar.startsWith('http')) return user.value.avatar
  // Otherwise prepend server address
  return `${API_BASE_URL}${user.value.avatar}`
})

// Password form
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

// Nickname form
const newNickname = ref('')

// Form validation
const formValid = computed(() => {
  if (newPassword.value) {
    return newPassword.value.length >= 6 && newPassword.value === confirmPassword.value
  }
  return true
})

const nicknameValid = computed(() => {
  return newNickname.value && newNickname.value.trim().length > 0
})

const changePassword = async () => {
  if (!formValid.value) {
    alert('请填写完整的密码信息，新密码至少6位且两次输入一致')
    return
  }

  if (!currentPassword.value) {
    alert('请输入当前密码')
    return
  }

  isSaving.value = true
  try {
    const response = await authAPI.changePassword({
      currentPassword: currentPassword.value,
      newPassword: newPassword.value
    })

    if (response.success) {
      alert('密码修改成功！')
      currentPassword.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
    } else {
      alert('密码修改失败：' + (response.message || '未知错误'))
    }
  } catch (error) {
    alert('密码修改失败：' + (error.message || '未知错误'))
  } finally {
    isSaving.value = false
  }
}

const changeNickname = async () => {
  if (!nicknameValid.value) {
    alert('请输入有效的昵称')
    return
  }

  isSaving.value = true
  try {
    const response = await authAPI.updateProfile({
      nickname: newNickname.value.trim()
    })

    if (response.success) {
      alert('昵称修改成功！')
      newNickname.value = ''
      // Refresh user data
      await authStore.checkAuth()
    } else {
      alert('昵称修改失败：' + (response.message || '未知错误'))
    }
  } catch (error) {
    alert('昵称修改失败：' + (error.message || '未知错误'))
  } finally {
    isSaving.value = false
  }
}

const handleAvatarChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  // Check file type
  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件（支持 JPG、PNG、GIF）')
    return
  }

  // Check file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    alert('图片大小不能超过 5MB')
    return
  }

  isUploading.value = true
  try {
    const formData = new FormData()
    formData.append('avatar', file)

    const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/auth/avatar`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: formData
    })

    const result = await response.json()

    if (result.success) {
      alert('头像上传成功！')
      // Refresh user data
      await authStore.checkAuth()
    } else {
      alert('头像上传失败：' + (result.message || '未知错误'))
    }
  } catch (error) {
    console.error('Avatar upload error:', error)
    alert('头像上传失败：' + (error.message || '未知错误'))
  } finally {
    isUploading.value = false
    if (avatarInput.value) {
      avatarInput.value.value = ''
    }
  }
}

const clearData = async () => {
  if (confirm('确定要清除所有学习数据吗？此操作不可恢复！')) {
    showConfirm.value = false
    try {
      const response = await userAPI.resetData()
      if (response.success) {
        alert('学习数据已清除！')
        // Clear currentStudyLevel from localStorage
        localStorage.removeItem('currentStudyLevel')
        // Refresh user data
        await authStore.checkAuth()
      } else {
        alert('清除失败：' + (response.message || '未知错误'))
      }
    } catch (error) {
      alert('清除失败：' + (error.message || '未知错误'))
    }
  }
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('zh-CN')
}

// Set user name from route if provided
onMounted(() => {
  if (route.query.from === 'profile' || route.query.from === 'home') {
    // Could add scroll to user info section
  }
})
</script>
