<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Admin Header -->
    <header class="bg-primary-600 text-white shadow-lg relative">
      <router-link to="/admin" class="absolute left-4 top-4 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors z-10">
        ← 返回后台
      </router-link>
      <h1 class="text-2xl font-bold text-center py-4">字库管理</h1>
    </header>

    <div class="container mx-auto px-4 py-8">
      <!-- Import/Export -->
      <div class="card mb-6">
        <h3 class="text-xl font-bold text-gray-800 mb-4">批量操作</h3>
        <div class="flex gap-4">
          <label class="btn-secondary cursor-pointer">
            导入CSV/Excel
            <input type="file" @change="handleFileImport" class="hidden" accept=".csv,.xlsx,.xls" />
          </label>
          <button @click="exportCharacters" class="btn-primary">导出CSV</button>
        </div>
        <p v-if="importResult" class="mt-4 text-sm">
          <span class="text-green-600">创建: {{ importResult.created }}</span>
          <span class="text-blue-600 ml-4">更新: {{ importResult.updated }}</span>
          <span v-if="importResult.failed > 0" class="text-red-600 ml-4">失败: {{ importResult.failed }}</span>
        </p>
      </div>

      <!-- Search & Filter -->
      <div class="card mb-6">
        <div class="flex flex-wrap gap-4">
          <input
            v-model="searchQuery"
            type="text"
            class="input-field flex-1"
            placeholder="搜索汉字、拼音或释义"
            @keyup.enter="loadCharacters"
          />
          <select v-model="selectedLevel" @change="loadCharacters" class="input-field w-40">
            <option value="">全部级别</option>
            <option v-for="level in 30" :key="level" :value="level">第{{ level }}级</option>
          </select>
          <button @click="loadCharacters" class="btn-primary">搜索</button>
          <button @click="showAddModal = true" class="btn-success">添加汉字</button>
        </div>
      </div>

      <!-- Characters Table -->
      <div class="card overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b-2 border-gray-200">
              <th class="text-left p-4 text-lg font-bold">汉字</th>
              <th class="text-left p-4 text-lg font-bold">拼音</th>
              <th class="text-left p-4 text-lg font-bold">释义</th>
              <th class="text-left p-4 text-lg font-bold">级别</th>
              <th class="text-left p-4 text-lg font-bold">状态</th>
              <th class="text-left p-4 text-lg font-bold">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="char in characters"
              :key="char.id"
              class="border-b border-gray-100 hover:bg-gray-50"
            >
              <td class="p-4 text-3xl font-bold text-primary-600">{{ char.char }}</td>
              <td class="p-4">{{ char.pinyin }}</td>
              <td class="p-4">{{ char.meaning }}</td>
              <td class="p-4 font-bold">{{ char.level }}</td>
              <td class="p-4">
                <span
                  :class="[
                    'px-3 py-1 rounded-full text-sm font-bold',
                    char.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  ]"
                >
                  {{ char.isActive ? '启用' : '禁用' }}
                </span>
              </td>
              <td class="p-4">
                <button
                  @click="editCharacter(char)"
                  class="text-primary-600 hover:text-primary-800 mr-2"
                >
                  编辑
                </button>
                <button
                  @click="deleteCharacter(char.id)"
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

    <!-- Add/Edit Modal -->
    <div v-if="showAddModal || editingChar" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="card max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <h3 class="text-2xl font-bold text-gray-800 mb-6">
          {{ editingChar ? '编辑汉字' : '添加汉字' }}
        </h3>
        <form @submit.prevent="saveCharacter" class="space-y-4">
          <div>
            <label class="block text-gray-700 font-bold mb-2">汉字</label>
            <input v-model="formData.char" type="text" class="input-field" maxlength="1" required />
          </div>
          <div>
            <label class="block text-gray-700 font-bold mb-2">拼音</label>
            <input v-model="formData.pinyin" type="text" class="input-field" required />
          </div>
          <div>
            <label class="block text-gray-700 font-bold mb-2">释义</label>
            <textarea v-model="formData.meaning" class="input-field" rows="3" required></textarea>
          </div>
          <div>
            <label class="block text-gray-700 font-bold mb-2">词组（逗号分隔）</label>
            <input v-model="formData.words" type="text" class="input-field" />
          </div>
          <div>
            <label class="block text-gray-700 font-bold mb-2">例句（逗号分隔）</label>
            <textarea v-model="formData.examples" class="input-field" rows="2"></textarea>
          </div>
          <div>
            <label class="block text-gray-700 font-bold mb-2">级别</label>
            <select v-model="formData.level" class="input-field" required>
              <option v-for="level in 30" :key="level" :value="level">第{{ level }}级</option>
            </select>
          </div>
          <div class="flex gap-4">
            <button type="submit" class="btn-primary flex-1">保存</button>
            <button type="button" @click="closeModal" class="btn-secondary flex-1">取消</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { characterAPI, adminAPI } from '@/api'

const characters = ref([])
const searchQuery = ref('')
const selectedLevel = ref('')
const pagination = ref({
  page: 1,
  limit: 50,
  total: 0,
  pages: 0
})
const showAddModal = ref(false)
const editingChar = ref(null)
const formData = ref({
  char: '',
  pinyin: '',
  meaning: '',
  words: '',
  examples: '',
  level: 1
})
const importResult = ref(null)

const loadCharacters = async (page = 1) => {
  try {
    const params = { page, limit: 50 }
    if (searchQuery.value) params.search = searchQuery.value
    if (selectedLevel.value) params.level = selectedLevel.value

    const response = await characterAPI.getAll(params)
    characters.value = response.characters
    pagination.value = response.pagination
  } catch (error) {
    console.error('Failed to load characters:', error)
  }
}

const changePage = (page) => {
  loadCharacters(page)
}

const editCharacter = (char) => {
  editingChar.value = char
  formData.value = {
    char: char.char,
    pinyin: char.pinyin,
    meaning: char.meaning,
    words: char.words ? char.words.join(', ') : '',
    examples: char.examples ? char.examples.join(', ') : '',
    level: char.level
  }
}

const closeModal = () => {
  showAddModal.value = false
  editingChar.value = null
  formData.value = {
    char: '',
    pinyin: '',
    meaning: '',
    words: '',
    examples: '',
    level: 1
  }
}

const saveCharacter = async () => {
  try {
    const data = {
      ...formData.value,
      words: formData.value.words ? formData.value.words.split(',').map(w => w.trim()) : [],
      examples: formData.value.examples ? formData.value.examples.split(',').map(e => e.trim()) : []
    }

    if (editingChar.value) {
      await characterAPI.update(editingChar.value.id, data)
    } else {
      await characterAPI.create(data)
    }

    closeModal()
    loadCharacters(pagination.value.page)
  } catch (error) {
    console.error('Failed to save character:', error)
  }
}

const deleteCharacter = async (id) => {
  if (!confirm('确定要删除这个汉字吗？')) return

  try {
    await characterAPI.delete(id)
    loadCharacters(pagination.value.page)
  } catch (error) {
    console.error('Failed to delete character:', error)
  }
}

const handleFileImport = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  const formData = new FormData()
  formData.append('file', file)

  try {
    const response = await adminAPI.importCharacters(formData)
    importResult.value = response.results
    loadCharacters(pagination.value.page)
  } catch (error) {
    console.error('Failed to import characters:', error)
  }

  event.target.value = ''
}

const exportCharacters = async () => {
  try {
    const params = {}
    if (selectedLevel.value) params.level = selectedLevel.value

    const blob = await adminAPI.exportCharacters(params)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'characters.csv')
    document.body.appendChild(link)
    link.click()
    link.remove()
  } catch (error) {
    console.error('Failed to export characters:', error)
  }
}

onMounted(() => {
  loadCharacters()
})
</script>
