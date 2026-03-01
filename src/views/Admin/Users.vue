<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Admin Header -->
    <header class="bg-primary-600 text-white shadow-lg relative">
      <router-link to="/admin" class="absolute left-4 top-4 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors z-10">
        ← 返回后台
      </router-link>
      <h1 class="text-2xl font-bold text-center py-4">用户管理</h1>
    </header>

    <div class="container mx-auto px-4 py-8">
      <!-- Search -->
      <div class="card mb-6">
        <div class="flex gap-4">
          <input
            v-model="searchQuery"
            type="text"
            class="input-field flex-1"
            placeholder="搜索用户名、邮箱或昵称"
            @keyup.enter="loadUsers"
          />
          <button @click="loadUsers" class="btn-primary">搜索</button>
        </div>
      </div>

      <!-- Users Table -->
      <div class="card overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b-2 border-gray-200">
              <th class="text-left p-4 text-lg font-bold">用户名</th>
              <th class="text-left p-4 text-lg font-bold">昵称</th>
              <th class="text-left p-4 text-lg font-bold">邮箱</th>
              <th class="text-left p-4 text-lg font-bold">级别</th>
              <th class="text-left p-4 text-lg font-bold">已学汉字</th>
              <th class="text-left p-4 text-lg font-bold">管理员</th>
              <th class="text-left p-4 text-lg font-bold">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="user in users"
              :key="user.id"
              class="border-b border-gray-100 hover:bg-gray-50"
            >
              <td class="p-4">{{ user.username }}</td>
              <td class="p-4">{{ user.nickname }}</td>
              <td class="p-4">{{ user.email }}</td>
              <td class="p-4 font-bold text-primary-600">{{ user.level }}</td>
              <td class="p-4">{{ user.totalLearned }}</td>
              <td class="p-4">
                <span
                  :class="[
                    'px-3 py-1 rounded-full text-sm font-bold',
                    user.isAdmin ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  ]"
                >
                  {{ user.isAdmin ? '是' : '否' }}
                </span>
              </td>
              <td class="p-4">
                <button
                  @click="viewUser(user.id)"
                  class="text-primary-600 hover:text-primary-800 mr-2"
                >
                  查看
                </button>
                <button
                  @click="deleteUser(user.id)"
                  class="text-red-600 hover:text-red-800"
                >
                  删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div v-if="pagination.pages > 1" class="flex justify-center mt-6 space-x-2">
          <button
            v-if="pagination.page > 1"
            @click="changePage(pagination.page - 1)"
            class="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            上一页
          </button>
          <span class="px-4 py-2 text-gray-600">
            第 {{ pagination.page }} / {{ pagination.pages }} 页
          </span>
          <button
            v-if="pagination.page < pagination.pages"
            @click="changePage(pagination.page + 1)"
            class="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            下一页
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { userAPI } from '@/api'

const router = useRouter()

const users = ref([])
const searchQuery = ref('')
const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  pages: 0
})

const loadUsers = async (page = 1) => {
  try {
    const response = await userAPI.getAllUsers({
      page,
      limit: 20,
      search: searchQuery.value
    })
    users.value = response.users
    pagination.value = response.pagination
  } catch (error) {
    console.error('Failed to load users:', error)
  }
}

const changePage = (page) => {
  loadUsers(page)
}

const viewUser = (id) => {
  router.push(`/admin/users/${id}`)
}

const deleteUser = async (id) => {
  if (!confirm('确定要删除这个用户吗？')) return

  try {
    await userAPI.deleteUser(id)
    loadUsers(pagination.value.page)
  } catch (error) {
    console.error('Failed to delete user:', error)
  }
}

onMounted(() => {
  loadUsers()
})
</script>
