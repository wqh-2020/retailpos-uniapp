<template>
  <view class="cashier-page">
    <!-- 顶部：扫码搜索栏 -->
    <view class="search-bar">
      <input
        class="search-input"
        v-model="keyword"
        placeholder="扫码或输入商品名称"
        confirm-type="search"
        @confirm="onSearch"
        focus
      />
      <button class="search-btn" @click="onSearch">🔍</button>
    </view>

    <!-- 中间：购物车列表 -->
    <scroll-view class="cart-list" scroll-y>
      <view v-if="cartStore.items.length === 0" class="empty-cart">
        <text>购物车为空</text>
        <text class="hint">请扫码或输入商品名称添加商品</text>
      </view>

      <view v-for="item in cartStore.items" :key="item.id" class="cart-item">
        <view class="item-info">
          <text class="item-name">{{ item.name }}</text>
          <text class="item-barcode">{{ item.barcode }}</text>
        </view>

        <view class="item-price">
          <text>￥{{ item.price.toFixed(2) }}</text>
        </view>

        <view class="item-quantity">
          <button class="qty-btn" @click="onMinusQty(item)">-</button>
          <input
            class="qty-input"
            type="number"
            v-model="item.quantity"
            @input="onUpdateQty(item)"
          />
          <button class="qty-btn" @click="onAddQty(item)">+</button>
        </view>

        <view class="item-subtotal">
          <text>￥{{ item.subtotal.toFixed(2) }}</text>
        </view>

        <view class="item-remove" @click="onRemoveItem(item)">
          <text class="remove-icon">✕</text>
        </view>
      </view>
    </scroll-view>

    <!-- 购物车底部：合计 + 操作 -->
    <view class="cart-footer">
      <view class="cart-total">
        <text>合计：</text>
        <text class="total-amount">￥{{ cartStore.totalAmount.toFixed(2) }}</text>
      </view>
      <view class="cart-actions">
        <button class="action-btn hold-btn" @click="onHoldOrder">挂单</button>
        <button class="action-btn clear-btn" @click="onClearCart">清空</button>
      </view>
    </view>

    <!-- 会员信息区 -->
    <view class="member-bar" @click="onSelectMember">
      <text v-if="!cartStore.memberId">会员：未选择（点击选择）</text>
      <text v-else>会员：{{ cartStore.memberName }}（折扣 {{ cartStore.memberDiscount }}%）      </text>
      <text class="member-arrow">›</text>
    </view>

    <!-- 促销信息区 -->
    <view v-if="cartStore.promotionName" class="promotion-bar">
      <text>促销：{{ cartStore.promotionName }}</text>
      <text class="promotion-discount">优惠 ￥{{ cartStore.discountAmount.toFixed(2) }}</text>
    </view>

    <!-- 结算信息区 -->
    <view class="checkout-info">
      <view class="checkout-row">
        <text>应收金额：</text>
        <text class="checkout-amount">￥{{ cartStore.actualAmount.toFixed(2) }}</text>
      </view>
      <view v-if="cartStore.discountAmount > 0" class="checkout-row">
        <text>优惠金额：</text>
        <text class="discount-amount">-￥{{ cartStore.discountAmount.toFixed(2) }}</text>
      </view>
    </view>

    <!-- 支付方式选择 -->
    <view class="payment-bar">
      <button
        v-for="method in paymentMethods"
        :key="method.value"
        class="payment-btn"
        :class="{ active: selectedPayment === method.value }"
        @click="onSelectPayment(method.value)"
      >{{ method.label }}</button>
    </view>

    <!-- 确认收款按钮 -->
    <button class="checkout-btn" @click="onCheckout" :disabled="cartStore.items.length === 0">
      确认收款 ￥{{ cartStore.actualAmount.toFixed(2) }}
    </button>

    <!-- 会员选择弹窗 -->
    <uni-popup ref="memberPopup" type="bottom">
      <view class="member-popup">
        <view class="popup-header">
          <text>选择会员</text>
          <text class="popup-close" @click="onCloseMemberPopup">✕</text>
        </view>
        <view class="popup-search">
          <input
            v-model="memberKeyword"
            placeholder="输入手机号或姓名搜索"
            @input="onSearchMember"
          />
        </view>
        <scroll-view class="member-list" scroll-y>
          <view
            v-for="member in memberList"
            :key="member.id"
            class="member-item"
            @click="onChooseMember(member)"
          >
            <text class="member-name">{{ member.name }}</text>
            <text class="member-phone">{{ member.phone }}</text>
            <text class="member-points">积分：{{ member.points }}</text>
          </view>
        </scroll-view>
      </view>
    </uni-popup>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useCartStore } from '@/store/cart'
import { useUserStore } from '@/store/user'
import { searchMembers } from '@/db/members'
import { createOrder } from '@/db/orders'
import { generateOrderNo } from '@/utils/orderNo'

// 购物车 Store
const cartStore = useCartStore()

// 用户 Store
const userStore = useUserStore()

// 搜索关键词
const keyword = ref('')

// 支付方式
const paymentMethods = [
  { label: '现金', value: 'cash' },
  { label: '微信', value: 'wechat' },
  { label: '支付宝', value: 'alipay' },
  { label: '银行卡', value: 'bankcard' },
  { label: '其他', value: 'other' }
]

// 选中的支付方式
const selectedPayment = ref('cash')

// 会员弹窗相关
const memberPopup = ref(null)
const memberKeyword = ref('')
const memberList = ref([])

/**
 * 搜索商品
 */
const onSearch = async () => {
  if (!keyword.value.trim()) {
    uni.showToast({ title: '请输入商品名称或条码', icon: 'none' })
    return
  }

  await cartStore.addItem(keyword.value.trim())
  keyword.value = ''
}

/**
 * 减少数量
 */
const onMinusQty = (item) => {
  if (item.quantity <= 1) {
    onRemoveItem(item)
    return
  }
  cartStore.updateQuantity(item.id, item.quantity - 1)
}

/**
 * 增加数量
 */
const onAddQty = (item) => {
  cartStore.updateQuantity(item.id, item.quantity + 1)
}

/**
 * 更新数量
 */
const onUpdateQty = (item) => {
  const qty = parseInt(item.quantity) || 1
  cartStore.updateQuantity(item.id, qty)
}

/**
 * 移除商品
 */
const onRemoveItem = (item) => {
  uni.showModal({
    title: '确认移除',
    content: `确定要移除「${item.name}」吗？`,
    success: (res) => {
      if (res.confirm) {
        cartStore.removeItem(item.id)
      }
    }
  })
}

/**
 * 挂单
 */
const onHoldOrder = () => {
  uni.showToast({ title: '挂单功能开发中', icon: 'none' })
}

/**
 * 清空购物车
 */
const onClearCart = () => {
  if (cartStore.items.length === 0) return

  uni.showModal({
    title: '确认清空',
    content: '确定要清空购物车吗？',
    success: (res) => {
      if (res.confirm) {
        cartStore.clearCart()
        uni.showToast({ title: '购物车已清空', icon: 'success' })
      }
    }
  })
}

/**
 * 选择会员
 */
const onSelectMember = async () => {
  memberKeyword.value = ''
  memberList.value = []
  memberPopup.value?.open()
}

/**
 * 搜索会员
 */
const onSearchMember = async () => {
  if (!memberKeyword.value.trim()) {
    memberList.value = []
    return
  }

  try {
    const result = await searchMembers({
      keyword: memberKeyword.value.trim(),
      pageSize: 20
    })
    memberList.value = result.list || []
  } catch (e) {
    console.error('搜索会员失败:', e)
  }
}

/**
 * 选择会员
 */
const onChooseMember = (member) => {
  cartStore.selectMember(member.id)
  memberPopup.value?.close()
  uni.showToast({ title: `已选择会员：${member.name}`, icon: 'success' })
}

/**
 * 关闭会员弹窗
 */
const onCloseMemberPopup = () => {
  memberPopup.value?.close()
}

/**
 * 选择支付方式
 */
const onSelectPayment = (method) => {
  selectedPayment.value = method
}

/**
 * 确认收款
 */
const onCheckout = async () => {
  if (cartStore.items.length === 0) {
    uni.showToast({ title: '购物车为空', icon: 'none' })
    return
  }

  // 获取结算信息
  const checkoutInfo = cartStore.getCheckoutInfo(selectedPayment.value)

  // 如果是现金支付，弹出输入实收金额
  if (selectedPayment.value === 'cash') {
    uni.showModal({
      title: '现金收款',
      content: `应收：￥${checkoutInfo.actualAmount.toFixed(2)}\n请输入实收金额：`,
      editable: true,
      placeholderText: '实收金额',
      success: async (res) => {
        if (res.confirm) {
          const cashReceived = parseFloat(res.content) || 0
          if (cashReceived < checkoutInfo.actualAmount) {
            uni.showToast({ title: '实收金额不足', icon: 'none' })
            return
          }

          checkoutInfo.cashReceived = cashReceived
          checkoutInfo.changeAmount = cashReceived - checkoutInfo.actualAmount

          await processCheckout(checkoutInfo)
        }
      }
    })
  } else {
    // 电子支付，直接处理
    await processCheckout(checkoutInfo)
  }
}

/**
 * 处理收款
 */
const processCheckout = async (checkoutInfo) => {
  try {
    // 显示加载中
    uni.showLoading({ title: '处理中...' })

    // 生成订单号
    checkoutInfo.orderNo = generateOrderNo()

    // 设置收银员信息
    checkoutInfo.cashierId = userStore.userInfo?.id || 1
    checkoutInfo.cashierName = userStore.userInfo?.name || '管理员'

    // 创建订单（事务）
    await createOrder(checkoutInfo)

    // 隐藏加载中
    uni.hideLoading()

    // 显示成功提示
    let message = `收款成功！\n订单号：${checkoutInfo.orderNo}`
    if (checkoutInfo.changeAmount > 0) {
      message += `\n找零：￥${checkoutInfo.changeAmount.toFixed(2)}`
    }

    uni.showModal({
      title: '收款成功',
      content: message,
      showCancel: false,
      success: () => {
        // 清空购物车
        cartStore.clearCart()
      }
    })

    // TODO: 打印小票
  } catch (e) {
    uni.hideLoading()
    console.error('收款失败:', e)
    uni.showToast({ title: '收款失败：' + e.message, icon: 'none' })
  }
}

// 页面加载时
onMounted(() => {
  console.log('[收银台] 页面加载完成')
})
</script>

<style scoped>
.cashier-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  padding: 20rpx;
  background: #fff;
  border-bottom: 1rpx solid #eee;
}

.search-input {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.search-btn {
  width: 80rpx;
  height: 80rpx;
  margin-left: 10rpx;
  padding: 0;
  background: #007aff;
  color: #fff;
  border-radius: 8rpx;
  font-size: 36rpx;
}

/* 购物车列表 */
.cart-list {
  flex: 1;
  padding: 20rpx;
  overflow-y: auto;
}

.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
  color: #999;
}

.empty-cart text {
  margin: 10rpx 0;
}

.hint {
  font-size: 24rpx;
  color: #ccc;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  margin-bottom: 20rpx;
  background: #fff;
  border-radius: 8rpx;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.item-name {
  font-size: 28rpx;
  font-weight: bold;
}

.item-barcode {
  font-size: 22rpx;
  color: #999;
}

.item-price {
  width: 150rpx;
  text-align: center;
  font-size: 28rpx;
  color: #f50;
}

.item-quantity {
  display: flex;
  align-items: center;
  width: 200rpx;
}

.qty-btn {
  width: 60rpx;
  height: 60rpx;
  padding: 0;
  line-height: 60rpx;
  text-align: center;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 32rpx;
}

.qty-input {
  width: 80rpx;
  height: 60rpx;
  text-align: center;
  border: 1rpx solid #eee;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.item-subtotal {
  width: 150rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: bold;
  color: #f50;
}

.item-remove {
  width: 60rpx;
  text-align: center;
}

.remove-icon {
  font-size: 36rpx;
  color: #999;
}

/* 购物车底部 */
.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
}

.cart-total {
  font-size: 32rpx;
}

.total-amount {
  font-size: 40rpx;
  font-weight: bold;
  color: #f50;
}

.cart-actions {
  display: flex;
}

.action-btn {
  margin-left: 20rpx;
  padding: 0 30rpx;
  height: 70rpx;
  line-height: 70rpx;
  font-size: 28rpx;
  border-radius: 8rpx;
}

.hold-btn {
  background: #ff9800;
  color: #fff;
}

.clear-btn {
  background: #f44336;
  color: #fff;
}

/* 会员栏 */
.member-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
  font-size: 28rpx;
}

.member-arrow {
  font-size: 36rpx;
  color: #999;
}

/* 促销栏 */
.promotion-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background: #e8f5e9;
  font-size: 28rpx;
  color: #4caf50;
}

.promotion-discount {
  font-weight: bold;
}

/* 结算信息 */
.checkout-info {
  padding: 20rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
}

.checkout-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10rpx 0;
  font-size: 28rpx;
}

.checkout-amount {
  font-size: 36rpx;
  font-weight: bold;
  color: #f50;
}

.discount-amount {
  color: #4caf50;
  font-weight: bold;
}

/* 支付方式 */
.payment-bar {
  display: flex;
  flex-wrap: wrap;
  padding: 20rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
}

.payment-btn {
  width: 30%;
  margin: 10rpx 1.66%;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.payment-btn.active {
  background: #007aff;
  color: #fff;
}

/* 确认收款按钮 */
.checkout-btn {
  margin: 20rpx;
  height: 100rpx;
  line-height: 100rpx;
  text-align: center;
  background: #4caf50;
  color: #fff;
  border-radius: 8rpx;
  font-size: 36rpx;
  font-weight: bold;
}

.checkout-btn[disabled] {
  background: #ccc;
}

/* 会员选择弹窗 */
.member-popup {
  background: #fff;
  border-radius: 16rpx 16rpx 0 0;
  padding: 20rpx;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #eee;
  font-size: 32rpx;
  font-weight: bold;
}

.popup-close {
  font-size: 36rpx;
  color: #999;
}

.popup-search {
  padding: 20rpx 0;
}

.popup-search input {
  height: 80rpx;
  padding: 0 20rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.member-list {
  max-height: 600rpx;
}

.member-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  border-bottom: 1rpx solid #eee;
}

.member-name {
  font-size: 28rpx;
  font-weight: bold;
}

.member-phone {
  font-size: 24rpx;
  color: #999;
}

.member-points {
  font-size: 24rpx;
  color: #ff9800;
}
</style>
