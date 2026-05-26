/**
 * 商品数据操作
 */

import sqlite from './sqlite.js'

/**
 * 根据条码查询商品
 * @param {string} barcode - 商品条码
 * @returns {Promise<Object|null>} 商品对象
 */
export async function getProductByBarcode(barcode) {
  const result = await sqlite.query(
    'SELECT * FROM products WHERE barcode = ? AND isActive = 1 LIMIT 1',
    [barcode]
  )
  return result?.[0] || null
}

/**
 * 根据ID查询商品
 * @param {number} id - 商品ID
 * @returns {Promise<Object|null>} 商品对象
 */
export async function getProductById(id) {
  const result = await sqlite.query(
    'SELECT * FROM products WHERE id = ? AND isActive = 1 LIMIT 1',
    [id]
  )
  return result?.[0] || null
}

/**
 * 搜索商品（名称/条码）
 * @param {string} keyword - 搜索关键词
 * @param {number} pageSize - 每页数量
 * @returns {Promise<Array>} 商品列表
 */
export async function searchProducts(keyword, pageSize = 20) {
  if (!keyword) return []

  const result = await sqlite.query(
    `SELECT * FROM products 
     WHERE isActive = 1 
     AND (name LIKE ? OR barcode LIKE ?)
     ORDER BY id DESC
     LIMIT ?`,
    [`%${keyword}%`, `%${keyword}%`, pageSize]
  )
  return result || []
}

/**
 * 获取商品列表（分页）
 * @param {Object} options - 查询选项
 * @param {number} options.categoryId - 分类ID
 * @param {string} options.keyword - 搜索关键词
 * @param {number} options.page - 页码
 * @param {number} options.pageSize - 每页数量
 * @returns {Promise<{list: Array, total: number}>}
 */
export async function getProducts(options = {}) {
  const { categoryId, keyword, page = 1, pageSize = 20 } = options

  let where = 'WHERE isActive = 1'
  const values = []

  if (categoryId) {
    where += ' AND categoryId = ?'
    values.push(categoryId)
  }

  if (keyword) {
    where += ' AND (name LIKE ? OR barcode LIKE ?)'
    values.push(`%${keyword}%`, `%${keyword}%`)
  }

  // 获取总数
  const countResult = await sqlite.query(
    `SELECT COUNT(*) as total FROM products ${where}`,
    values
  )
  const total = countResult?.[0]?.total || 0

  // 获取列表
  const offset = (page - 1) * pageSize
  const list = await sqlite.query(
    `SELECT * FROM products ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...values, pageSize, offset]
  )

  return { list: list || [], total }
}

/**
 * 添加商品
 * @param {Object} product - 商品数据
 * @returns {Promise<number>} 新商品ID
 */
export async function addProduct(product) {
  const result = await sqlite.execute(
    `INSERT INTO products (name, barcode, price, costPrice, stock, categoryId, image, isActive)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      product.name,
      product.barcode || '',
      product.price || 0,
      product.costPrice || 0,
      product.stock || 0,
      product.categoryId || 1,
      product.image || ''
    ]
  )
  return result.lastId
}

/**
 * 更新商品
 * @param {number} id - 商品ID
 * @param {Object} product - 商品数据
 * @returns {Promise<void>}
 */
export async function updateProduct(id, product) {
  await sqlite.execute(
    `UPDATE products 
     SET name = ?, barcode = ?, price = ?, costPrice = ?, stock = ?, 
         categoryId = ?, image = ?, updatedAt = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      product.name,
      product.barcode || '',
      product.price || 0,
      product.costPrice || 0,
      product.stock || 0,
      product.categoryId || 1,
      product.image || '',
      id
    ]
  )
}

/**
 * 删除商品（软删除）
 * @param {number} id - 商品ID
 * @returns {Promise<void>}
 */
export async function deleteProduct(id) {
  await sqlite.execute(
    'UPDATE products SET isActive = 0 WHERE id = ?',
    [id]
  )
}

/**
 * 获取所有分类
 * @returns {Promise<Array>} 分类列表
 */
export async function getCategories() {
  const result = await sqlite.query(
    'SELECT * FROM categories ORDER BY sortOrder ASC'
  )
  return result || []
}

/**
 * 添加分类
 * @param {string} name - 分类名称
 * @returns {Promise<number>} 新分类ID
 */
export async function addCategory(name) {
  const result = await sqlite.execute(
    'INSERT INTO categories (name, sortOrder) VALUES (?, 0)',
    [name]
  )
  return result.lastId
}
