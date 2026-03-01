import { defineStore } from 'pinia'
import { authAPI } from '@/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    isLoading: false
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user?.isAdmin || false
  },

  actions: {
    async register(data) {
      this.isLoading = true
      try {
        const response = await authAPI.register(data)
        this.token = response.token
        this.user = response.user
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(response.user))
        return response
      } finally {
        this.isLoading = false
      }
    },

    async login(data) {
      this.isLoading = true
      try {
        const response = await authAPI.login(data)
        this.token = response.token
        this.user = response.user
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(response.user))
        // Set currentStudyLevel to user's current level on login
        localStorage.setItem('currentStudyLevel', String(response.user.level))
        return response
      } finally {
        this.isLoading = false
      }
    },

    async checkAuth() {
      if (!this.token) {
        return
      }

      try {
        const response = await authAPI.getMe()
        this.user = response.user
        localStorage.setItem('user', JSON.stringify(response.user))
      } catch (error) {
        this.logout()
      }
    },

    async refreshUser() {
      if (!this.token) return

      try {
        const response = await authAPI.getMe()
        console.log('Refresh user response:', response)
        this.user = response.user
        localStorage.setItem('user', JSON.stringify(response.user))
      } catch (error) {
        console.error('Failed to refresh user:', error)
      }
    },

    async updateProfile(data) {
      try {
        const response = await authAPI.updateProfile(data)
        this.user = response.user
        localStorage.setItem('user', JSON.stringify(response.user))
        return response
      } catch (error) {
        throw error
      }
    },

    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
})
