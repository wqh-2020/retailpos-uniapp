/**
 * 订单数据操作
 */

import sqlite from './sqlite.js'
import { updateMemberPoints, addPointsLog } from './members.js'
import { updateProductStock } from './products.js'

/**
 * 创建订单（事务）
 * @param {Object} orderInfo - 订单信息
 * @returns {Promise<void>}
 */
export async function createOrder(orderInfo) {
  await sqlite.transaction([
    // 1. 插入订单主表
    {
      sql: `INSERT INTO orders 
            (orderNo, totalAmount, discountAmount, actualAmount, 
             paymentMethod, cashReceived, changeAmount,
             memberId, memberName, 
             pointsEarned, pointsUsed,
             promotionId, promotionName,
             cashierId, cashierName, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      params: [
        orderInfo.orderNo,
        orderInfo.totalAmount,
        orderInfo.discountAmount,
        orderInfo.actualAmount,
        orderInfo.paymentMethod,
        orderInfo.cashReceived || null,
        orderInfo.changeAmount || null,
        orderInfo.memberId || null,
        orderInfo.memberName || null,
        orderInfo.pointsEarned || 0,
        orderInfo.pointsUsed || 0,
        orderInfo.promotionId || null,
        orderInfo.promotionName || null,
        orderInfo.cashierId || 1,
        orderInfo.cashierName || '管理员',
        'completed'
      ]
    },

    // 2. 插入订单明细
    ...orderInfo.items.map(item => ({
      sql: `INSERT INTO orderItems 
            (orderNo, productId, productName, price, quantity, subtotal)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      params: [
        orderInfo.orderNo,
        item.id,
        item.name,
        item.price,
        item.quantity,
        item.subtotal
      ]
    })),

    // 3. 插入支付记录
    {
      sql: `INSERT INTO payments (orderNo, method, amount)
            VALUES (?, ?, ?)`,
      params: [
        orderInfo.orderNo,
        orderInfo.paymentMethod,
        orderInfo.actualAmount
      ]
    },

    // 4. 更新商品库存
    ...orderInfo.items.map(item => ({
      sql: `UPDATE products SET stock = stock - ? WHERE id = ?`,
      params: [item.quantity, item.id]
    })),

    // 5. 更新会员积分（如果有关联会员）
    ...(orderInfo.memberId ? [{
      sql: `UPDATE members SET points = points + ? WHERE id = ?`,
      params: [orderInfo.pointsEarned || 0, orderInfo.memberId]
    }] : [])
  ])

  console.log('[Orders] 订单创建成功:', orderInfo.orderNo)
}

/**
 * 获取订单列表（分页）
 * @param {Object} options - 查询选项
 * @returns {Promise<{list: Array, total: number}>}
 */
export async function getOrders(options = {}) {
  const { 
    startTime, 
    endTime, 
    paymentMethod, 
    page = 1, 
    pageSize = 20 
  } = options

  let where = 'WHERE 1=1'
  const values = []

  if (startTime) {
    where += ' AND createdAt >= ?'
    values.push(startTime)
  }

  if (endTime) {
    where += ' AND createdAt <= ?'
    values.push(endTime)
  }

  if (paymentMethod) {
    where += ' AND paymentMethod = ?'
    values.push(paymentMethod)
  }

  // 获取总数
  const countResult = await sqlite.query(
    `SELECT COUNT(*) as total FROM orders ${where}`,
    values
  )
  const total = countResult?.[0]?.total || 0

  // 获取列表
  const offset = (page - 1) * pageSize
  const list = await sqlite.query(
    `SELECT * FROM orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...values, pageSize, offset]
  )

  return { list: list || [], total }
}

/**
 * 根据订单号查询订单
 * @param {string} orderNo - 订单号
 * @returns {Promise<Object|null>}
 */
export async function getOrderById(orderNo) {
  const result = await sqlite.query(
    'SELECT * FROM orders WHERE orderNo = ? LIMIT 1',
    [orderNo]
  )
  return result?.[0] || null
}

/**
 * 获取订单明细
 * @param {string} orderNo - 订单号
 * @returns {Promise<Array>}
 */
export async function getOrderItems(orderNo) {
  const result = await sqlite.query(
    'SELECT * FROM orderItems WHERE orderNo = ?',
    [orderNo]
  )
  return result || []
}

/**
 * 获取销售统计
 * @param {string} startDate - 开始日期
 * @param {string} endDate - 结束日期
 * @returns {Promise<Object>}
 */
export async function getSalesStats(startDate, endDate) {
  const result = await sqlite.query(
    `SELECT 
        COUNT(*) as orderCount,
        SUM(totalAmount) as totalSales,
        SUM(discountAmount) as totalDiscount,
        SUM(actualAmount) as actualSales
      FROM orders
      WHERE createdAt >= ? AND createdAt <= ?
      AND status = 'completed'`,
    [startDate, endDate]
  )

  return result?.[0] || {
    orderCount: 0,
    totalSales: 0,
    totalDiscount: 0,
    actualSales: 0
  }
}
