const express = require('express')
const router = express.Router()
const db = require('../config/db')

router.get('/', async (req, res) => {
  try {
    const { category, page = 1, pageSize = 10 } = req.query
    let sql = 'SELECT * FROM knowledge_base'
    const params = []

    if (category) {
      sql += ' WHERE category = ?'
      params.push(category)
    }

    sql += ` ORDER BY created_at DESC LIMIT ${parseInt(pageSize)} OFFSET ${(parseInt(page) - 1) * parseInt(pageSize)}`

    const knowledge = await db.query(sql, params)

    let countSql = 'SELECT COUNT(*) as total FROM knowledge_base'
    const countParams = []
    if (category) {
      countSql += ' WHERE category = ?'
      countParams.push(category)
    }
    const [countResult] = await db.query(countSql, countParams)

    res.json({
      success: true,
      data: {
        list: knowledge,
        total: countResult.total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.get('/featured', async (req, res) => {
  try {
    const knowledge = await db.query(
      'SELECT * FROM knowledge_base WHERE is_featured = 1 ORDER BY created_at DESC LIMIT 5'
    )
    res.json({ success: true, data: knowledge })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.get('/categories', async (req, res) => {
  try {
    const categories = await db.query(
      'SELECT DISTINCT category FROM knowledge_base WHERE category IS NOT NULL'
    )
    res.json({ success: true, data: categories.map(c => c.category) })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const knowledge = await db.query('SELECT * FROM knowledge_base WHERE id = ?', [id])

    if (knowledge.length === 0) {
      return res.status(404).json({ success: false, message: '内容不存在' })
    }

    res.json({ success: true, data: knowledge[0] })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { title, content, category, tags, is_featured } = req.body
    const result = await db.query(
      'INSERT INTO knowledge_base (title, content, category, tags, is_featured) VALUES (?, ?, ?, ?, ?)',
      [title, content, category, tags, is_featured || 0]
    )
    res.json({ success: true, message: '创建成功', data: { id: result.insertId } })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { title, content, category, tags, is_featured } = req.body
    await db.query(
      'UPDATE knowledge_base SET title = ?, content = ?, category = ?, tags = ?, is_featured = ? WHERE id = ?',
      [title, content, category, tags, is_featured || 0, id]
    )
    res.json({ success: true, message: '更新成功' })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await db.query('DELETE FROM knowledge_base WHERE id = ?', [id])
    res.json({ success: true, message: '删除成功' })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

module.exports = router
