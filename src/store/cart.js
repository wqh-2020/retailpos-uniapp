/**
 * 购物车状态管理（纯 JavaScript 版本）
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getProductByBarcode, getProductById } from '@/db/products'
import { getMemberById } from '@/db/members'
import { findBestPromotion } from '@/db/promotions'

export const useCartStore = defineStore('cart', () => {
  // ========== 状态 ==========
  const items = ref([])
  const memberId = ref(undefined)
  const memberName = ref('')
  const memberLevel = ref(0)
  const memberDiscount = ref(0)
  const promotionId = ref(undefined)
  const promotionName = ref('')

  // ========== 计算属性 ==========
  const totalAmount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.subtotal, 0)
  })

  const discountAmount = computed(() => {
    return items.value.reduce((sum, item) => sum + (item.discount || 0), 0)
  })

  const actualAmount = computed(() => {
    return Math.max(0, totalAmount.value - discountAmount.value)
  })

  const pointsEarned = computed(() => {
    return Math.floor(actualAmount.value)
  })

  // ========== 方法 ==========
  const addItem = async (barcode) => {
    try {
      const product = await getProductByBarcode(barcode)
      if (!product) {
        uni.showToast({
          title: '商品不存在',
          icon: 'error'
        })
        return false
      }

      const existIndex = items.value.findIndex(item => item.id === product.id)

      if (existIndex >= 0) {
        items.value[existIndex].quantity++
        items.value[existIndex].subtotal = 
          items.value[existIndex].price * items.value[existIndex].quantity
      } else {
        items.value.push({
          id: product.id,
          name: product.name,
          barcode: product.barcode,
          price: product.price,
          quantity: 1,
          subtotal: product.price
        })
      }

      await recalcPromotion()
      return true
    } catch (e) {
      console.error('[Cart] 添加商品失败:', e)
      return false
    }
  }

  const removeItem = (id) => {
    items.value = items.value.filter(item => item.id !== id)
    recalcPromotion()
  }

  const clearCart = () => {
    items.value = []
    memberId.value = undefined
    memberName.value = ''
    memberLevel.value = 0
    memberDiscount.value = 0
    promotionId.value = undefined
    promotionName.value = ''
  }

  const selectMember = async (id) => {
    try {
      const member = await getMemberById(id)
      if (!member) return

      memberId.value = member.id
      memberName.value = member.name
      memberLevel.value = member.level || 0

      const discountMap = [0, 5, 10, 15]
      memberDiscount.value = discountMap[memberLevel.value] || 0

      await recalcPromotion()
    } catch (e) {
      console.error('[Cart] 选择会员失败:', e)
    }
  }

  const recalcPromotion = async () => {
    if (items.value.length === 0) {
      promotionId.value = undefined
      promotionName.value = ''
      return
    }

    try {
      const bestPromotion = await findBestPromotion(items.value, memberId.value)
      if (bestPromotion) {
        promotionId.value = bestPromotion.id
        promotionName.value = bestPromotion.name
      }
    } catch (e) {
      console.error('[Cart] 计算促销失败:', e)
    }
  }

  const getCheckoutInfo = (paymentMethod, cashReceived) => {
    return {
      items: items.value,
      totalAmount: totalAmount.value,
      discountAmount: discountAmount.value,
      actualAmount: actualAmount.value,
      memberId: memberId.value,
      memberName: memberName.value,
      memberDiscount: memberDiscount.value,
      pointsEarned: pointsEarned.value,
      pointsUsed: 0,
      pointsDiscount: 0,
      promotionId: promotionId.value,
      promotionName: promotionName.value,
      paymentMethod,
      cashReceived,
      changeAmount: cashReceived ? Math.max(0, cashReceived - actualAmount.value) : 0
    }
  }

  return {
    items,
    memberId,
    memberName,
    memberLevel,
    memberDiscount,
    promotionId,
    promotionName,
    totalAmount,
    discountAmount,
    actualAmount,
    pointsEarned,
    addItem,
    removeItem,
    clearCart,
    selectMember,
    recalcPromotion,
    getCheckoutInfo
  }
})
