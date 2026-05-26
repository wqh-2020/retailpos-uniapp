/**
 * 数据库初始化
 * 在浏览器环境中使用 Mock 数据，在真机中初始化 SQLite
 */

import { sqlite, isApp } from './sqlite.js'

// 数据库表创建 SQL
const TABLE_SQL = [
  `CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sortOrder INTEGER DEFAULT 0,
    isActive INTEGER DEFAULT 1
  )`,
  
  `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    barcode TEXT UNIQUE,
    price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    categoryId INTEGER,
    isActive INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE,
    level TEXT DEFAULT 'normal',
    points INTEGER DEFAULT 0,
    isActive INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderNo TEXT UNIQUE NOT NULL,
    totalAmount REAL NOT NULL,
    discountAmount REAL DEFAULT 0,
    actualAmount REAL NOT NULL,
    paymentMethod TEXT NOT NULL,
    cashReceived REAL,
    changeAmount REAL,
    memberId INTEGER,
    memberName TEXT,
    pointsEarned INTEGER DEFAULT 0,
    pointsUsed INTEGER DEFAULT 0,
    promotionId INTEGER,
    promotionName TEXT,
    cashierId INTEGER,
    cashierName TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'completed'
  )`,
  
  `CREATE TABLE IF NOT EXISTS orderItems (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderNo TEXT NOT NULL,
    productId INTEGER NOT NULL,
    productName TEXT NOT NULL,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    subtotal REAL NOT NULL
  )`,
  
  `CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderNo TEXT NOT NULL,
    method TEXT NOT NULL,
    amount REAL NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS promotions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    value REAL NOT NULL,
    startDate TEXT NOT NULL,
    endDate TEXT NOT NULL,
    minAmount REAL DEFAULT 0,
    maxDiscount REAL DEFAULT 0,
    isActive INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS memberPointsLogs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    memberId INTEGER NOT NULL,
    type TEXT NOT NULL,
    points INTEGER NOT NULL,
    balance INTEGER NOT NULL,
    remark TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS stockRecords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productId INTEGER NOT NULL,
    type TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    remark TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    roleId INTEGER,
    isActive INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    permissions TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT
  )`,
  
  `CREATE TABLE IF NOT EXISTS loginLogs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    username TEXT NOT NULL,
    ip TEXT,
    userAgent TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS operationLogs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    action TEXT NOT NULL,
    detail TEXT,
    ip TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`
]

// 默认数据
const DEFAULT_DATA = [
  // 默认分类
  { table: 'categories', data: [
    { name: '饮料', sortOrder: 1, isActive: 1 },
    { name: '零食', sortOrder: 2, isActive: 1 },
    { name: '方便食品', sortOrder: 3, isActive: 1 }
  ]},
  
  // 默认管理员
  { table: 'users', data: [
    { username: 'admin', password: 'admin123', roleId: 1, isActive: 1 }
  ]},
  
  // 默认角色
  { table: 'roles', data: [
    { code: 'admin', name: '管理员', permissions: '["all"]' }
  ]},
  
  // 默认设置
  { table: 'settings', data: [
    { key: 'shopName', value: '聚买买零售店' },
    { key: 'shopAddress', value: '' }
  ]}
]

// 初始化数据库
export async function initDatabase() {
  if (!isApp) {
    console.log('[浏览器环境] 跳过数据库初始化，使用 Mock 数据')
    return Promise.resolve()
  }
  
  try {
    // 打开数据库
    await sqlite.open()
    
    // 创建表
    for (const sql of TABLE_SQL) {
      await sqlite.execute(sql)
    }
    
    // 检查是否需要插入默认数据
    const categories = await sqlite.query('SELECT COUNT(*) as total FROM categories')
    if (categories[0].total === 0) {
      // 插入默认数据
      for (const item of DEFAULT_DATA) {
        for (const row of item.data) {
          const keys = Object.keys(row).join(', ')
          const placeholders = Object.keys(row).map(() => '?').join(', ')
          const values = Object.values(row)
          
          await sqlite.execute(
            `INSERT INTO ${item.table} (${keys}) VALUES (${placeholders})`,
            values
          )
        }
      }
    }
    
    console.log('数据库初始化成功')
    return Promise.resolve()
  } catch (e) {
    console.error('数据库初始化失败', e)
    return Promise.reject(e)
  }
}
