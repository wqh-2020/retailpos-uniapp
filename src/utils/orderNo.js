/**
 * 生成订单号
 * 格式：YYYYMMDDHHmmss + 3位随机数
 * 例如：20260526120845123
 */

/**
 * 生成订单号
 * @returns {string} 订单号
 */
export function generateOrderNo() {
  const now = new Date()
  
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  
  const timestamp = `${year}${month}${day}${hours}${minutes}${seconds}`
  
  // 3位随机数
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  
  return timestamp + random
}

/**
 * 生成流水号（用于其他业务）
 * @param {string} prefix - 前缀（如：CG-采购、PD-盘点）
 * @returns {string} 流水号
 */
export function generateSerialNo(prefix = '') {
  const now = new Date()
  
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  
  const dateStr = `${year}${month}${day}`
  
  // 4位随机数
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  
  return prefix ? `${prefix}-${dateStr}-${random}` : `${dateStr}${random}`
}
