/**
 * 认证数据操作
 */

import sqlite from './sqlite.js'
import { md5 } from '@/utils/crypto.js'

/**
 * 用户登录
 * @param {string} username - 用户名
 * @param {string} password - 密码（明文）
 * @returns {Promise<Object|null>} 用户信息或 null
 */
export async function login(username, password) {
  const passwordHash = md5(password)

  const result = await sqlite.query(
    `SELECT u.*, r.name as roleName, r.permissions
     FROM users u
     LEFT JOIN roles r ON u.roleId = r.id
     WHERE u.username = ? AND u.password = ? AND u.isActive = 1
     LIMIT 1`,
    [username, passwordHash]
  )

  if (result.length === 0) return null

  const user = result[0]

  // 记录登录日志
  await logLogin(user.id, user.username)

  return user
}

/**
 * 根据ID获取用户
 * @param {number} id - 用户ID
 * @returns {Promise<Object|null>}
 */
export async function getUserById(id) {
  const result = await sqlite.query(
    `SELECT u.*, r.name as roleName
     FROM users u
     LEFT JOIN roles r ON u.roleId = r.id
     WHERE u.id = ? AND u.isActive = 1
     LIMIT 1`,
    [id]
  )
  return result?.[0] || null
}

/**
 * 获取所有用户
 * @returns {Promise<Array>} 用户列表
 */
export async function getUsers() {
  const result = await sqlite.query(
    `SELECT u.*, r.name as roleName
     FROM users u
     LEFT JOIN roles r ON u.roleId = r.id
     WHERE u.isActive = 1
     ORDER BY u.id DESC`
  )
  return result || []
}

/**
 * 添加用户
 * @param {Object} user - 用户数据
 * @returns {Promise<number>} 新用户ID
 */
export async function addUser(user) {
  const passwordHash = md5(user.password || '123456')

  const result = await sqlite.execute(
    `INSERT INTO users (username, password, name, roleId, isActive)
     VALUES (?, ?, ?, ?, 1)`,
    [
      user.username,
      passwordHash,
      user.name,
      user.roleId || 2
    ]
  )

  return result.lastId
}

/**
 * 更新用户
 * @param {number} id - 用户ID
 * @param {Object} user - 用户数据
 * @returns {Promise<void>}
 */
export async function updateUser(id, user) {
  let sql = 'UPDATE users SET name = ?, roleId = ?'
  const params = [user.name, user.roleId]

  if (user.password) {
    sql += ', password = ?'
    params.push(md5(user.password))
  }

  sql += ' WHERE id = ?'
  params.push(id)

  await sqlite.execute(sql, params)
}

/**
 * 删除用户（软删除）
 * @param {number} id - 用户ID
 * @returns {Promise<void>}
 */
export async function deleteUser(id) {
  await sqlite.execute(
    'UPDATE users SET isActive = 0 WHERE id = ?',
    [id]
  )
}

/**
 * 获取所有角色
 * @returns {Promise<Array>} 角色列表
 */
export async function getRoles() {
  const result = await sqlite.query(
    'SELECT * FROM roles ORDER BY id ASC'
  )
  return result || []
}

/**
 * 记录登录日志
 * @param {number} userId - 用户ID
 * @param {string} username - 用户名
 */
async function logLogin(userId, username) {
  try {
    await sqlite.execute(
      `INSERT INTO loginLogs (userId, username, ip, createdAt)
       VALUES (?, ?, ?, datetime('now'))`,
      [userId, username, '']
    )
  } catch (e) {
    console.error('[Auth] 记录登录日志失败:', e)
  }
}
