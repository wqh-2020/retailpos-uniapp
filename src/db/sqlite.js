/**
 * SQLite 数据库封装
 * 在浏览器环境中使用 Mock 数据，在真机中使用 plus.sqlite
 */

// 检测运行环境
const isApp = typeof plus !== 'undefined'

// Mock 数据（浏览器环境使用）
const mockData = {
  products: [
    { id: 1, name: '可口可乐', barcode: '6901234567890', price: 3.50, stock: 100, categoryId: 1, isActive: 1, createdAt: '2026-01-01' },
    { id: 2, name: '百事可乐', barcode: '6901234567891', price: 3.00, stock: 80, categoryId: 1, isActive: 1, createdAt: '2026-01-01' },
    { id: 3, name: '康师傅红烧牛肉面', barcode: '6901234567892', price: 4.50, stock: 50, categoryId: 2, isActive: 1, createdAt: '2026-01-01' }
  ],
  categories: [
    { id: 1, name: '饮料', sortOrder: 1, isActive: 1 },
    { id: 2, name: '方便食品', sortOrder: 2, isActive: 1 }
  ],
  members: [
    { id: 1, name: '张三', phone: '13800138000', level: 'gold', points: 500, isActive: 1 },
    { id: 2, name: '李四', phone: '13800138001', level: 'silver', points: 200, isActive: 1 }
  ],
  orders: [],
  orderItems: [],
  payments: [],
  promotions: [
    { id: 1, name: '全场9折', type: 'discount', value: 10, startDate: '2026-01-01', endDate: '2026-12-31', isActive: 1, minAmount: 0, maxDiscount: 0 }
  ],
  users: [
    { id: 1, username: 'admin', password: 'admin123', roleId: 1, isActive: 1 }
  ],
  roles: [
    { id: 1, code: 'admin', name: '管理员', permissions: '["all"]' }
  ],
  settings: [
    { key: 'shopName', value: '聚买买零售店' },
    { key: 'shopAddress', value: '北京市朝阳区' }
  ]
}

// 模拟 SQL 执行（非常简化的版本）
function executeMockSQL(sql, params = []) {
  console.log('[MockDB] 执行 SQL:', sql, params)
  
  const upperSQL = sql.trim().toUpperCase()
  
  // SELECT 查询
  if (upperSQL.startsWith('SELECT')) {
    const table = extractTableFromSQL(sql)
    let data = mockData[table] || []
    
    // 处理 WHERE 条件（极度简化）
    if (sql.includes('WHERE')) {
      // 这里应该解析 WHERE 条件，但为了简化，我们直接返回所有数据
      // 实际应用中需要正确解析 SQL
    }
    
    // 处理 COUNT(*)
    if (sql.includes('COUNT(*)')) {
      return [{ total: data.length }]
    }
    
    return data
  }
  
  // INSERT
  if (upperSQL.startsWith('INSERT')) {
    const table = extractTableFromSQL(sql)
    const newId = Date.now()
    // 简化：不解析 SQL，直接返回一个成功标志
    console.log(`[MockDB] 插入数据到 ${table}`)
    return [{ lastID: newId, changes: 1 }]
  }
  
  // UPDATE
  if (upperSQL.startsWith('UPDATE')) {
    const table = extractTableFromSQL(sql)
    console.log(`[MockDB] 更新 ${table}`)
    return [{ changes: 1 }]
  }
  
  // DELETE
  if (upperSQL.startsWith('DELETE')) {
    const table = extractTableFromSQL(sql)
    console.log(`[MockDB] 删除 ${table}`)
    return [{ changes: 1 }]
  }
  
  return []
}

// 从 SQL 中提取表名（简化版）
function extractTableFromSQL(sql) {
  const upperSQL = sql.trim().toUpperCase()
  
  if (upperSQL.startsWith('SELECT')) {
    const match = sql.match(/FROM\s+(\w+)/i)
    return match ? match[1] : 'products'
  }
  
  if (upperSQL.startsWith('INSERT')) {
    const match = sql.match(/INTO\s+(\w+)/i)
    return match ? match[1] : 'products'
  }
  
  if (upperSQL.startsWith('UPDATE')) {
    const match = sql.match(/UPDATE\s+(\w+)/i)
    return match ? match[1] : 'products'
  }
  
  if (upperSQL.startsWith('DELETE')) {
    const match = sql.match(/FROM\s+(\w+)/i)
    return match ? match[1] : 'products'
  }
  
  return 'products'
}

// 数据库操作封装
const sqlite = {
  // 打开数据库
  async open() {
    if (isApp) {
      return new Promise((resolve, reject) => {
        plus.sqlite.openDatabase({
          name: 'retailpos',
          path: '_doc/retailpos.db',
          success: () => {
            console.log('数据库打开成功')
            resolve()
          },
          fail: (e) => {
            console.error('数据库打开失败', e)
            reject(e)
          }
        })
      })
    } else {
      console.log('[浏览器环境] 使用 Mock 数据')
      return Promise.resolve()
    }
  },
  
  // 执行查询
  async query(sql, params = []) {
    if (isApp) {
      return new Promise((resolve, reject) => {
        plus.sqlite.selectSQL({
          name: 'retailpos',
          sql: params.length ? this.formatSQL(sql, params) : sql,
          success: (data) => resolve(data),
          fail: (e) => reject(e)
        })
      })
    } else {
      // 浏览器环境：返回 Mock 数据
      return Promise.resolve(executeMockSQL(sql, params))
    }
  },
  
  // 执行增删改
  async execute(sql, params = []) {
    if (isApp) {
      return new Promise((resolve, reject) => {
        plus.sqlite.executeSQL({
          name: 'retailpos',
          sql: params.length ? this.formatSQL(sql, params) : sql,
          success: () => resolve(),
          fail: (e) => reject(e)
        })
      })
    } else {
      // 浏览器环境：Mock 执行
      console.log('[MockDB] 执行:', sql, params)
      return Promise.resolve()
    }
  },
  
  // 事务处理
  async transaction(operations) {
    if (isApp) {
      await this.execute('BEGIN TRANSACTION')
      try {
        for (const op of operations) {
          await this.execute(op.sql, op.params)
        }
        await this.execute('COMMIT')
      } catch (e) {
        await this.execute('ROLLBACK')
        throw e
      }
    } else {
      console.log('[MockDB] 事务执行:', operations.length, '条操作')
      return Promise.resolve()
    }
  },
  
  // 格式化 SQL（替换 ? 占位符）
  formatSQL(sql, params) {
    let index = 0
    return sql.replace(/\?/g, () => {
      const val = params[index++]
      if (typeof val === 'string') {
        return `'${val.replace(/'/g, "''")}'`
      }
      return val
    })
  }
}

export { sqlite, isApp, mockData }
