/**
 * 加密工具
 * 使用 MD5（简单加密，用于演示）
 */

/**
 * MD5 加密
 * @param {string} str - 明文
 * @returns {string} MD5 密文（32位小写）
 */
export function md5(str) {
  // 简单的 MD5 实现（来自网上开源代码）
  function safeAdd(x, y) {
    const lsw = (x & 0xffff) + (y & 0xffff)
    const msw = (x >> 16) + (y >> 16) + (lsw >> 16)
    return (msw << 16) | (lsw & 0xffff)
  }

  function bitRotateLeft(num, cnt) {
    return (num << cnt) | (num >>> (32 - cnt))
  }

  function md5cmn(q, a, b, x, s, t) {
    return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b)
  }

  function md5fF(a, b, c, d, x, s, t) {
    return md5cmn((b & c) | (b(~ & d)), a, b, x, s, t)
  }

  function md5fG(a, b, c, d, x, s, t) {
    return md5cmn((d & b) | (c & ~d), a, b, x, s, t)
  }

  function md5fH(a, b, c, d, x, s, t) {
    return md5cmn(b ^ c ^ d, a, b, x, s, t)
  }

  function md5fI(a, b, c, d, x, s, t) {
    return md5cmn(c ^ (b | ~d), a, b, x, s, t)
  }

  function processBlock(state, block) {
    let a = state[0]
    let b = state[1]
    let c = state[2]
    let d = state[3]

    a = md5fF(a, b, c, d, block[0], 7, -680876936)
    d = md5fF(d, a, b, c, block[1], 12, -389564586)
    c = md5fF(c, d, a, b, block[2], 17, 606105819)
    b = md5fF(b, c, d, a, block[3], 22, -1044525330)
    a = md5fF(a, b, c, d, block[4], 7, -176418897)
    d = md5fF(d, a, b, c, block[5], 12, 1200080426)
    c = md5fF(c, d, a, b, block[6], 17, -1473231341)
    b = md5fF(b, c, d, a, block[7], 22, -45705983)
    a = md5fF(a, b, c, d, block[8], 7, 1770035416)
    d = md5fF(d, a, b, c, block[9], 12, -1958414417)
    c = md5fF(c, d, a, b, block[10], 17, -42063)
    b = md5fF(b, c, d, a, block[11], 22, -1990404162)
    a = md5fF(a, b, c, d, block[12], 7, 1804603682)
    d = md5fF(d, a, b, c, block[13], 12, -403257723)
    c = md5fF(c, d, a, b, block[14], 17, -1502002290)
    b = md5fF(b, c, d, a, block[15], 22, 1236535329)

    a = md5fG(a, b, c, d, block[1], 5, -165796510)
    d = md5fG(d, a, b, c, block[6], 9, -1069501632)
    c = md5fG(c, d, a, b, block[11], 14, 643717713)
    b = md5fG(b, c, d, a, block[0], 20, -373897302)
    a = md5fG(a, b, c, d, block[5], 5, -701558691)
    d = md5fG(d, a, b, c, block[10], 9, 38016083)
    c = md5fG(c, d, a, b, block[15], 14, -660478335)
    b = md5fG(b, c, d, a, block[4], 20, -405537848)
    a = md5fG(a, b, c, d, block[9], 5, 568446438)
    d = md5fG(d, a, b, c, block[14], 9, -1019803690)
    c = md5fG(c, d, a, b, block[3], 14, -187363961)
    b = md5fG(b, c, d, a, block[8], 20, 1163531501)
    a = md5fG(a, b, c, d, block[13], 5, -1444681467)
    d = md5fG(d, a, b, c, block[2], 9, -51403784)
    c = md5fG(c, d, a, b, block[7], 14, 1735328473)
    b = md5fG(b, c, d, a, block[12], 20, -1926607734)

    a = md5fH(a, b, c, d, block[5], 4, -378558)
    d = md5fH(d, a, b, c, block[8], 11, -2022574463)
    c = md5fH(c, d, a, b, block[11], 16, 1839030562)
    b = md5fH(b, c, d, a, block[14], 23, -35309556)
    a = md5fH(a, b, c, d, block[1], 4, -1530992060)
    d = md5fH(d, a, b, c, block[4], 11, 1272893353)
    c = md5fH(c, d, a, b, block[7], 16, -155497632)
    b = md5fH(b, c, d, a, block[10], 23, -1094730640)
    a = md5fH(a, b, c, d, block[13], 4, 681279174)
    d = md5fH(d, a, b, c, block[0], 11, -358537222)
    c = md5fH(c, d, a, b, block[3], 16, -722521979)
    b = md5fH(b, c, d, a, block[6], 23, 76029189)
    a = md5fH(a, b, c, d, block[9], 4, -640364487)
    d = md5fH(d, a, b, c, block[12], 11, -421815835)
    c = md5fH(c, d, a, b, block[15], 16, 530742520)
    b = md5fH(b, c, d, a, block[2], 23, -995338651)

    a = md5fI(a, b, c, d, block[0], 6, -198630844)
    d = md5fI(d, a, b, c, block[7], 10, 1126891415)
    c = md5fI(c, d, a, b, block[14], 15, -1416354905)
    b = md5fI(b, c, d, a, block[5], 21, -57434055)
    a = md5fI(a, b, c, d, block[12], 6, 1700485571)
    d = md5fI(d, a, b, c, block[3], 10, -1894986606)
    c = md5fI(c, d, a, b, block[10], 15, -1051523)
    b = md5fI(b, c, d, a, block[1], 21, -2054922799)
    a = md5fI(a, b, c, d, block[8], 6, 1873313359)
    d = md5fI(d, a, b, c, block[15], 10, -30611744)
    c = md5fI(c, d, a, b, block[6], 15, -1560198380)
    b = md5fI(b, c, d, a, block[13], 21, 1309151649)
    a = md5fI(a, b, c, d, block[4], 6, -145523070)
    d = md5fI(d, a, b, c, block[11], 10, -1120210379)
    c = md5fI(c, d, a, b, block[2], 15, 718787259)
    b = md5fI(b, c, d, a, block[9], 21, -343485551)

    state[0] = safeAdd(a, state[0])
    state[1] = safeAdd(b, state[1])
    state[2] = safeAdd(c, state[2])
    state[3] = safeAdd(d, state[3])
  }

  function processData(data) {
    let offset = 0
    const state = [1732584193, -271733879, -1732584194, 271733878]

    while (offset < data.length) {
      const block = data.slice(offset, offset + 64)
      processBlock(state, block)
      offset += 64
    }

    return state
  }

  function toHexString(num) {
    let hex = ''
    for (let i = 0; i < 4; i++) {
      hex += ((num >> (i * 8)) & 0xff).toString(16).padStart(2, '0')
    }
    return hex
  }

  // 字符串转字节数组
  const bytes = []
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i)
    if (code < 0x80) {
      bytes.push(code)
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f))
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
    }
  }

  // 填充
  const bitLen = bytes.length * 8
  bytes.push(0x80)
  while (bytes.length % 64 !== 56) {
    bytes.push(0)
  }
  bytes.push(
    (bitLen & 0xff),
    (bitLen >> 8) & 0xff,
    (bitLen >> 16) & 0xff,
    (bitLen >> 24) & 0xff,
    0, 0, 0, 0
  )

  const state = processData(bytes)

  return state.map(toHexString).join('')
}

/**
 * 简单哈希（用于非密码场景）
 * @param {string} str - 输入字符串
 * @returns {string} 哈希值
 */
export function simpleHash(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // 转换为32位整数
  }
  return Math.abs(hash).toString(16)
}
