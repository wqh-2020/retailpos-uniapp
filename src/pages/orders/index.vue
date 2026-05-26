<template>
  <view class="orders-page">
    <view class="page-header">
      <text class="page-title">订单管理</text>
    </view>

    <view class="filter-bar">
      <picker mode="date" @change="onStartDateChange">
        <view class="date-picker">{{ startDate || '开始日期' }}</view>
      </picker>
      <text class="date-separator">至</text>
      <picker mode="date" @change="onEndDateChange">
        <view class="date-picker">{{ endDate || '结束日期' }}</view>
      </picker>
      <button class="filter-btn" @click="loadOrders">查询</button>
    </view>

    <scroll-view class="order-list" scroll-y>
      <view v-if="orders.length === 0" class="empty">
        <text>暂无订单</text>
      </view>

      <view
        v-for="order in orders"
        :key="order.orderNo"
        class="order-item"
        @click="onViewOrder(order)"
      >
        <view class="order-header">
          <text class="order-no">{{ order.orderNo }}</text>
          <text class="order-amount">￥{{ order.actualAmount?.toFixed(2) }}</text>
        </view>
        <view class="order-info">
          <text class="order-payment">{{ getPaymentName(order.paymentMethod) }}</text>
          <text class="order-cashier">{{ order.cashierName }}</text>
          <text class="order-time">{{ order.createdAt }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getOrders } from '@/db/orders.js'

const orders = ref([])
const startDate = ref('')
const endDate = ref('')

const loadOrders = async () => {
  try {
    const result = await getOrders({
      startTime: startDate.value ? startDate.value + ' 00:00:00' : '',
      endTime: endDate.value ? endDate.value + ' 23:59:59' : '',
      page: 1,
      pageSize: 50
    })
    orders.value = result.list || []
  } catch (e) {
    console.error('加载订单失败:', e)
    uni.showToast({ title: '加载失败', icon: 'error' })
  }
}

const onStartDateChange = (e) => {
  startDate.value = e.detail.value
}

const onEndDateChange = (e) => {
  endDate.value = e.detail.value
}

const onViewOrder = (order) => {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

const getPaymentName = (method) => {
  const map = {
    'cash': '现金',
    'wechat': '微信',
    'alipay': '支付宝',
    'bankcard': '银行卡',
    'other': '其他'
  }
  return map[method] || method
}

onMounted(() => {
  // 默认加载今天的订单
  const today = new Date().toISOString().split('T')[0]
  startDate.value = today
  endDate.value = today
  loadOrders()
})
</script>

<style scoped>
.orders-page {
  padding: 20rpx;
}

.page-header {
  margin-bottom: 20rpx;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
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

.order-list {
  height: calc(100vh - 300rpx);
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}

.order-item {
  background: #fff;
  padding: 20rpx;
  margin-bottom: 20rpx;
  border-radius: 8rpx;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10rpx;
}

.order-no {
  font-size: 28rpx;
  font-weight: bold;
}

.order-amount {
  font-size: 32rpx;
  font-weight: bold;
  color: #f50;
}

.order-info {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #999;
}
</style>
