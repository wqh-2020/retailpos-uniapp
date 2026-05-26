/**
 * 促销数据操作
 */

import sqlite from './sqlite.js'

/**
 * 获取所有有效促销
 * @returns {Promise<Array>} 促销列表
 */
export async function getActivePromotions() {
  const now = new Date().toISOString().split('T')[0]

  const result = await sqlite.query(
    `SELECT * FROM promotions 
     WHERE isActive = 1 
     AND (startDate IS NULL OR startDate <= ?)
     AND (endDate IS NULL OR endDate >= ?)
     ORDER BY id DESC`,
    [now, now]
  )

  return result || []
}

/**
 * 根据ID查询促销
 * @param {number} id - 促销ID
 * @returns {Promise<Object|null>} 促销对象
 */
export async function getPromotionById(id) {
  const result = await sqlite.query(
    'SELECT * FROM promotions WHERE id = ? AND isActive = 1 LIMIT 1',
    [id]
  )
  return result?.[0] || null
}

/**
 * 查找最佳促销（简化版）
 * @param {Array} items - 购物车商品
 * @param {number} memberId - 会员ID（可选）
 * @returns {Promise<Object|null>} 最佳促销
 */
export async function findBestPromotion(items, memberId) {
  if (!items || items.length === 0) return null

  // 计算总金额
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0)

  // 获取所有有效促销
  const promotions = await getActivePromotions()

  if (promotions.length === 0) return null

  // 简化逻辑：找到第一个满足满减条件的促销
  for (const promo of promotions) {
    if (promo.type === 'amount_off' && promo.minAmount && totalAmount >= promo.minAmount) {
      return promo
    }

    if (promo.type === 'percent_off') {
      return promo
    }
  }

  return null
}

/**
 * 添加促销
 * @param {Object} promotion - 促销数据
 * @returns {Promise<number>} 新促销ID
 */
export async function addPromotion(promotion) {
  const result = await sqlite.execute(
    `INSERT INTO promotions (name, type, discountValue, minAmount, startDate, endDate, isActive)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [
      promotion.name,
      promotion.type,
      promotion.discountValue || 0,
      promotion.minAmount || 0,
      promotion.startDate || null,
      promotion.endDate || null
    ]
  )
  return result.lastId
}

/**
 * 更新促销
 * @param {number} id - 促销ID
 * @param {Object} promotion - 促销数据
 * @returns {Promise<void>}
 */
export async function updatePromotion(id, promotion) {
  await sqlite.execute(
    `UPDATE promotions 
     SET name = ?, type = ?, discountValue = ?, minAmount = ?, 
         startDate = ?, endDate = ?, isActive = ?
     WHERE id = ?`,
    [
      promotion.name,
      promotion.type,
      promotion.discountValue || 0,
      promotion.minAmount || 0,
      promotion.startDate || null,
      promotion.endDate || null,
      promotion.isActive !== undefined ? (promotion.isActive ? 1 : 0) : 1,
      id
    ]
  )
}

/**
 * 删除促销（软删除）
 * @param {number} id - 促销ID
 * @returns {Promise<void>}
 */
export async function deletePromotion(id) {
  await sqlite.execute(
    'UPDATE promotions SET isActive = 0 WHERE id = ?',
    [id]
  )
}
