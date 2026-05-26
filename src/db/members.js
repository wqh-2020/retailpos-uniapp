/**
 * 会员数据操作
 */

import sqlite from './sqlite.js'

/**
 * 根据ID查询会员
 * @param {number} id - 会员ID
 * @returns {Promise<Object|null>} 会员对象
 */
export async function getMemberById(id) {
  const result = await sqlite.query(
    'SELECT * FROM members WHERE id = ? AND isActive = 1 LIMIT 1',
    [id]
  )
  return result?.[0] || null
}

/**
 * 根据手机号查询会员
 * @param {string} phone - 手机号
 * @returns {Promise<Object|null>} 会员对象
 */
export async function getMemberByPhone(phone) {
  const result = await sqlite.query(
    'SELECT * FROM members WHERE phone = ? AND isActive = 1 LIMIT 1',
    [phone]
  )
  return result?.[0] || null
}

/**
 * 获取会员列表（分页）
 * @param {Object} options - 查询选项
 * @returns {Promise<{list: Array, total: number}>}
 */
export async function getMembers(options = {}) {
  const { keyword, level, page = 1, pageSize = 20 } = options

  let where = 'WHERE isActive = 1'
  const values = []

  if (keyword) {
    where += ' AND (name LIKE ? OR phone LIKE ?)'
    values.push(`%${keyword}%`, `%${keyword}%`)
  }

  if (level !== undefined && level !== '') {
    where += ' AND level = ?'
    values.push(level)
  }

  // 获取总数
  const countResult = await sqlite.query(
    `SELECT COUNT(*) as total FROM members ${where}`,
    values
  )
  const total = countResult?.[0]?.total || 0

  // 获取列表
  const offset = (page - 1) * pageSize
  const list = await sqlite.query(
    `SELECT * FROM members ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...values, pageSize, offset]
  )

  return { list: list || [], total }
}

/**
 * 添加会员
 * @param {Object} member - 会员数据
 * @returns {Promise<number>} 新会员ID
 */
export async function addMember(member) {
  const result = await sqlite.execute(
    `INSERT INTO members (name, phone, level, isActive)
     VALUES (?, ?, ?, 1)`,
    [
      member.name,
      member.phone || '',
      member.level || 0
    ]
  )
  return result.lastId
}

/**
 * 更新会员
 * @param {number} id - 会员ID
 * @param {Object} member - 会员数据
 * @returns {Promise<void>}
 */
export async function updateMember(id, member) {
  await sqlite.execute(
    `UPDATE members 
     SET name = ?, phone = ?, level = ?
     WHERE id = ?`,
    [member.name, member.phone, member.level, id]
  )
}

/**
 * 删除会员（软删除）
 * @param {number} id - 会员ID
 * @returns {Promise<void>}
 */
export async function deleteMember(id) {
  await sqlite.execute(
    'UPDATE members SET isActive = 0 WHERE id = ?',
    [id]
  )
}

/**
 * 更新会员积分
 * @param {number} id - 会员ID
 * @param {number} pointsChange - 积分变化（正数为加，负数为减）
 * @returns {Promise<void>}
 */
export async function updateMemberPoints(id, pointsChange) {
  await sqlite.execute(
    'UPDATE members SET points = points + ? WHERE id = ?',
    [pointsChange, id]
  )
}

/**
 * 添加积分日志
 * @param {number} memberId - 会员ID
 * @param {number} change - 积分变化
 * @param {string} type - 类型（'earn' 获得 / 'redeem' 抵扣）
 * @param {string} orderNo - 订单号（可选）
 * @returns {Promise<void>}
 */
export async function addPointsLog(memberId, change, type, orderNo = '') {
  await sqlite.execute(
    `INSERT INTO memberPointsLogs (memberId, change, type, orderNo)
     VALUES (?, ?, ?, ?)`,
    [memberId, change, type, orderNo]
  )
}
