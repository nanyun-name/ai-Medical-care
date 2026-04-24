const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../config/db')
const dbConfig = require('../config/database')

router.post('/register', async (req, res) => {
  try {
    const { username, password, nickname } = req.body

    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await db.query(
      'INSERT INTO users (username, password, nickname, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, nickname || username, 'user']
    )

    res.json({ success: true, message: '注册成功', data: { id: result.insertId } })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: '用户名已存在' })
    }
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    const users = await db.query('SELECT * FROM users WHERE username = ?', [username])

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' })
    }

    const user = users[0]
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' })
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      dbConfig.jwt.secret,
      { expiresIn: dbConfig.jwt.expiresIn }
    )

    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          role: user.role,
          avatar: user.avatar
        }
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '登录失败' })
  }
})

router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body

    const users = await db.query('SELECT * FROM users WHERE username = ? AND role = "admin"', [username])

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: '管理员账号或密码错误' })
    }

    const user = users[0]
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: '管理员账号或密码错误' })
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      dbConfig.jwt.secret,
      { expiresIn: dbConfig.jwt.expiresIn }
    )

    res.json({
      success: true,
      message: '管理员登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          role: user.role,
          avatar: user.avatar
        }
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '管理员登录失败' })
  }
})

router.get('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) {
      return res.status(401).json({ success: false, message: '未登录' })
    }

    const decoded = jwt.verify(token, dbConfig.jwt.secret)
    const users = await db.query('SELECT id, username, nickname, avatar, role FROM users WHERE id = ?', [decoded.id])

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' })
    }

    res.json({ success: true, data: users[0] })
  } catch (error) {
    res.status(401).json({ success: false, message: 'token无效' })
  }
})

router.get('/', async (req, res) => {
  try {
    const { limit, page, pageSize } = req.query
    let sql = 'SELECT id, username, nickname, avatar, role, created_at FROM users'
    let countSql = 'SELECT COUNT(*) as total FROM users'
    const params = []
    const countParams = []

    if (limit) {
      sql += ' ORDER BY created_at DESC LIMIT ?'
      params.push(parseInt(limit))
    } else if (page && pageSize) {
      sql += ` ORDER BY created_at DESC LIMIT ${parseInt(pageSize)} OFFSET ${(parseInt(page) - 1) * parseInt(pageSize)}`
    }

    const users = await db.query(sql, params)
    const countResult = await db.query(countSql, countParams)
    const total = countResult[0].total

    const todayResult = await db.query(
      "SELECT COUNT(*) as today FROM users WHERE DATE(created_at) = CURDATE()"
    )
    const today = todayResult[0].today

    res.json({
      success: true,
      data: {
        list: users,
        total,
        today
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

module.exports = router
