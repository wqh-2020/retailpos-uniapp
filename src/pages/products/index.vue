<template>
  <view class="products-page">
    <view class="page-header">
      <text class="page-title">商品管理</text>
      <button class="add-btn" @click="onAddProduct">+ 新增</button>
    </view>

    <view class="search-bar">
      <input
        v-model="keyword"
        placeholder="搜索商品名称或条码"
        class="search-input"
      />
    </view>

    <scroll-view class="product-list" scroll-y>
      <view v-if="products.length === 0" class="empty">
        <text>暂无商品</text>
      </view>

      <view
        v-for="product in products"
        :key="product.id"
        class="product-item"
      >
        <view class="product-info">
          <text class="product-name">{{ product.name }}</text>
          <text class="product-barcode">{{ product.barcode }}</text>
        </view>
        <view class="product-price">
          <text>￥{{ product.price.toFixed(2) }}</text>
        </view>
        <view class="product-stock">
          <text>库存：{{ product.stock }}</text>
        </view>
        <view class="product-actions">
          <button @click="onEditProduct(product)">编辑</button>
          <button @click="onDeleteProduct(product)">删除</button>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getProducts } from '@/db/products.js'

const products = ref([])
const keyword = ref('')
const page = ref(1)
const pageSize = 20

const loadProducts = async () => {
  try {
    const result = await getProducts({
      keyword: keyword.value,
      page: page.value,
      pageSize
    })
    products.value = result.list || []
  } catch (e) {
    console.error('加载商品失败:', e)
    uni.showToast({ title: '加载失败', icon: 'error' })
  }
}

const onAddProduct = () => {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

const onEditProduct = (product) => {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

const onDeleteProduct = (product) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除「${product.name}」吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showToast({ title: '功能开发中', icon: 'none' })
      }
    }
  })
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.products-page {
  padding: 20rpx;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
}

.add-btn {
  background: #4caf50;
  color: #fff;
  padding: 10rpx 30rpx;
  border-radius: 8rpx;
}

.search-bar {
  margin-bottom: 20rpx;
}

.search-input {
  height: 80rpx;
  padding: 0 20rpx;
  background: #fff;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.product-list {
  height: calc(100vh - 300rpx);
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}

.product-item {
  background: #fff;
  padding: 20rpx;
  margin-bottom: 20rpx;
  border-radius: 8rpx;
}

.product-name {
  font-size: 32rpx;
  font-weight: bold;
}

.product-barcode {
  font-size: 24rpx;
  color: #999;
  margin-left: 20rpx;
}

.product-price {
  color: #f50;
  font-size: 28rpx;
  margin: 10rpx 0;
}

.product-stock {
  font-size: 24rpx;
  color: #666;
}

.product-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.product-actions button {
  margin-left: 20rpx;
  padding: 10rpx 30rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
}
</style>
