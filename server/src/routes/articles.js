const express = require('express')
const router = express.Router()
const db = require('../config/db')

router.get('/', async (req, res) => {
  try {
    const { category, page = 1, pageSize = 10 } = req.query
    let sql = 'SELECT * FROM articles WHERE is_published = 1'
    const params = []
    
    if (category) {
      sql += ' AND category = ?'
      params.push(category)
    }
    
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize))
    
    const articles = await db.query(sql, params)
    
    let countSql = 'SELECT COUNT(*) as total FROM articles WHERE is_published = 1'
    const countParams = []
    if (category) {
      countSql += ' AND category = ?'
      countParams.push(category)
    }
    const [countResult] = await db.query(countSql, countParams)
    
    res.json({
      success: true,
      data: {
        list: articles,
        total: countResult.total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const articles = await db.query('SELECT * FROM articles WHERE id = ?', [id])
    
    if (articles.length === 0) {
      return res.status(404).json({ success: false, message: '文章不存在' })
    }
    
    await db.query('UPDATE articles SET view_count = view_count + 1 WHERE id = ?', [id])
    
    res.json({ success: true, data: articles[0] })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { title, content, summary, cover_image, category, tags, author_id } = req.body
    const result = await db.query(
      'INSERT INTO articles (title, content, summary, cover_image, category, tags, author_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, content, summary, cover_image, category, tags, author_id]
    )
    res.json({ success: true, message: '创建成功', data: { id: result.insertId } })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { title, content, summary, cover_image, category, tags } = req.body
    await db.query(
      'UPDATE articles SET title = ?, content = ?, summary = ?, cover_image = ?, category = ?, tags = ? WHERE id = ?',
      [title, content, summary, cover_image, category, tags, id]
    )
    res.json({ success: true, message: '更新成功' })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await db.query('DELETE FROM articles WHERE id = ?', [id])
    res.json({ success: true, message: '删除成功' })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

module.exports = router
