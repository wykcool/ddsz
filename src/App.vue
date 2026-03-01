<template>
  <div id="app" class="min-h-screen">
    <router-view />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/store/auth'

const authStore = useAuthStore()

onMounted(() => {
  // Check if user is logged in
  authStore.checkAuth()
})
</script>

<style>
/* Global styles */
* {
  box-sizing: border-box;
}

#app {
  font-family: system-ui, -apple-system, sans-serif;
}
</style>
