<template>
  <view class="reports-page">
    <view class="page-header">
      <text class="page-title">报表统计</text>
    </view>

    <view class="stats-card">
      <view class="stats-row">
        <view class="stats-item">
          <text class="stats-value">{{ stats.orderCount || 0 }}</text>
          <text class="stats-label">订单数</text>
        </view>
        <view class="stats-item">
          <text class="stats-value">￥{{ (stats.totalSales || 0).toFixed(2) }}</text>
          <text class="stats-label">总销售额</text>
        </view>
      </view>
      <view class="stats-row">
        <view class="stats-item">
          <text class="stats-value">￥{{ (stats.actualSales || 0).toFixed(2) }}</text>
          <text class="stats-label">实收金额</text>
        </view>
        <view class="stats-item">
          <text class="stats-value">￥{{ (stats.totalDiscount || 0).toFixed(2) }}</text>
          <text class="stats-label">优惠金额</text>
        </view>
      </view>
    </view>

    <view class="filter-bar">
      <picker mode="date" @change="onStartDateChange">
        <view class="date-picker">{{ startDate || '开始日期' }}</view>
      </picker>
      <text class="date-separator">至</text>
      <picker mode="date" @change="onEndDateChange">
        <view class="date-picker">{{ endDate || '结束日期' }}</view>
      </picker>
      <button class="filter-btn" @click="loadStats">查询</button>
    </view>

    <view class="chart-placeholder">
      <text>图表功能开发中...</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getSalesStats } from '@/db/orders.js'

const stats = ref({})
const startDate = ref('')
const endDate = ref('')

const loadStats = async () => {
  try {
    const result = await getSalesStats(
      startDate.value || new Date().toISOString().split('T')[0],
      endDate.value || new Date().toISOString().split('T')[0]
    )
    stats.value = result
  } catch (e) {
    console.error('加载统计失败:', e)
  }
}

const onStartDateChange = (e) => {
  startDate.value = e.detail.value
}

const onEndDateChange = (e) => {
  endDate.value = e.detail.value
}

onMounted(() => {
  // 默认加载今天的统计
  const today = new Date().toISOString().split('T')[0]
  startDate.value = today
  endDate.value = today
  loadStats()
})
</script>

<style scoped>
.reports-page {
  padding: 20rpx;
}

.page-header {
  margin-bottom: 20rpx;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
}

.stats-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.stats-row {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20rpx;
}

.stats-row:last-child {
  margin-bottom: 0;
}

.stats-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stats-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #f50;
  margin-bottom: 10rpx;
}

.stats-label {
  font-size: 24rpx;
  color: #999;
}

.filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  flex-wrap: wrap;
}

.date-picker {
  padding: 10rpx 20rpx;
  background: #fff;
  border-radius: 8rpx;
  font-size: 24rpx;
}

.date-separator {
  margin: 0 10rpx;
  color: #999;
}

.filter-btn {
  margin-left: 20rpx;
  padding: 10rpx 30rpx;
  background: #4caf50;
  color: #fff;
  border-radius: 8rpx;
  font-size: 24rpx;
}

.chart-placeholder {
  background: #fff;
  border-radius: 16rpx;
  padding: 100rpx 0;
  text-align: center;
  color: #999;
  font-size: 28rpx;
}
</style>
