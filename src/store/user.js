/**
 * 用户状态管理（纯 JavaScript 版本）
 * 使用 Pinia
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginDB, getUserById } from '@/db/auth'

export const useUserStore = defineStore('user', () => {
  // 状态
  const userInfo = ref(null)
  const isLoggedIn = ref(false)
  const token = ref('')

  // 登录
  const login = async (username, password) => {
    try {
      const user = await loginDB(username, password)

      if (!user) {
        return { success: false, message: '用户名或密码错误' }
      }

      userInfo.value = user
      isLoggedIn.value = true
      token.value = 'token_' + user.id + '_' + Date.now()

      // 保存到本地存储
      uni.setStorageSync('userInfo', JSON.stringify(user))
      uni.setStorageSync('token', token.value)

      return { success: true, user }
    } catch (e) {
      console.error('[User] 登录失败:', e)
      return { success: false, message: e.message }
    }
  }

  // 注销
  const logout = () => {
    userInfo.value = null
    isLoggedIn.value = false
    token.value = ''

    uni.removeStorageSync('userInfo')
    uni.removeStorageSync('token')

    uni.reLaunch({
      url: '/pages/login/index'
    })
  }

  // 从本地存储恢复登录状态
  const restoreLogin = () => {
    try {
      const savedUser = uni.getStorageSync('userInfo')
      const savedToken = uni.getStorageSync('token')

      if (savedUser && savedToken) {
        userInfo.value = JSON.parse(savedUser)
        token.value = savedToken
        isLoggedIn.value = true
        return true
      }
    } catch (e) {
      console.error('[User] 恢复登录状态失败:', e)
    }

    return false
  }

  return {
    userInfo,
    isLoggedIn,
    token,
    login,
    logout,
    restoreLogin
  }
})
