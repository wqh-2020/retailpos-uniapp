/**
 * 设置数据操作
 */

import sqlite from './sqlite.js'

/**
 * 获取设置值
 * @param {string} key - 设置键
 * @returns {Promise<string|null>} 设置值
 */
export async function getSetting(key) {
  const result = await sqlite.query(
    'SELECT value FROM settings WHERE key = ? LIMIT 1',
    [key]
  )
  return result?.[0]?.value || null
}

/**
 * 设置值
 * @param {string} key - 设置键
 * @param {string} value - 设置值
 * @returns {Promise<void>}
 */
export async function setSetting(key, value) {
  // 先尝试更新
  const updateResult = await sqlite.execute(
    'UPDATE settings SET value = ? WHERE key = ?',
    [value, key]
  )

  // 如果更新失败（0行受影响），则插入
  if (updateResult.changes === 0) {
    await sqlite.execute(
      'INSERT INTO settings (key, value) VALUES (?, ?)',
      [key, value]
    )
  }
}

/**
 * 获取所有设置
 * @returns {Promise<Object>} 设置对象
 */
export async function getAllSettings() {
  const result = await sqlite.query(
    'SELECT key, value FROM settings'
  )

  const settings = {}
  for (const row of result || []) {
    settings[row.key] = row.value
  }

  return settings
}
