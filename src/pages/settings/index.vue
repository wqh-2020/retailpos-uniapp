<template>
  <view class="settings-page">
    <view class="page-header">
      <text class="page-title">系统设置</text>
    </view>

    <view class="settings-list">
      <view class="settings-item" @click="onSetting('shopName')">
        <text class="settings-label">店铺名称</text>
        <text class="settings-value">{{ shopName }}</text>
        <text class="settings-arrow">›</text>
      </view>

      <view class="settings-item" @click="onSetting('shopAddress')">
        <text class="settings-label">店铺地址</text>
        <text class="settings-value">{{ shopAddress || '未设置' }}</text>
        <text class="settings-arrow">›</text>
      </view>

      <view class="settings-item" @click="onSetting('shopPhone')">
        <text class="settings-label">联系电话</text>
        <text class="settings-value">{{ shopPhone || '未设置' }}</text>
        <text class="settings-arrow">›</text>
      </view>

      <view class="settings-item" @click="onLogout">
        <text class="settings-label" style="color: #f44336;">退出登录</text>
        <text class="settings-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user.js'
import { getSetting, setSetting } from '@/db/settings.js'

const userStore = useUserStore()
const shopName = ref('')
const shopAddress = ref('')
const shopPhone = ref('')

const loadSettings = async () => {
  try {
    shopName.value = await getSetting('shopName') || '聚买买零售店'
    shopAddress.value = await getSetting('shopAddress') || ''
    shopPhone.value = await getSetting('shopPhone') || ''
  } catch (e) {
    console.error('加载设置失败:', e)
  }
}

const onSetting = (key) => {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

const onLogout = () => {
  uni.showModal({
    title: '确认退出',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
      }
    }
  })
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.settings-page {
  padding: 20rpx;
}

.page-header {
  margin-bottom: 20rpx;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
}

.settings-list {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.settings-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.settings-item:last-child {
  border-bottom: none;
}

.settings-label {
  flex: 1;
  font-size: 28rpx;
}

.settings-value {
  font-size: 28rpx;
  color: #999;
  margin-right: 10rpx;
}

.settings-arrow {
  font-size: 36rpx;
  color: #999;
}
</style>
