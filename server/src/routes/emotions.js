const express = require('express')
const router = express.Router()
const db = require('../config/db')

router.get('/', async (req, res) => {
  try {
    const { user_id, start_date, end_date, page = 1, pageSize = 10 } = req.query
    let sql = 'SELECT * FROM emotion_records WHERE 1=1'
    const params = []
    
    if (user_id) {
      sql += ' AND user_id = ?'
      params.push(user_id)
    }
    
    if (start_date) {
      sql += ' AND created_at >= ?'
      params.push(start_date)
    }
    
    if (end_date) {
      sql += ' AND created_at <= ?'
      params.push(end_date)
    }
    
    sql += ` ORDER BY created_at DESC LIMIT ${parseInt(pageSize)} OFFSET ${(parseInt(page) - 1) * parseInt(pageSize)}`
    
    const records = await db.query(sql, params)
    
    let countSql = 'SELECT COUNT(*) as total FROM emotion_records WHERE 1=1'
    const countParams = []
    if (user_id) {
      countSql += ' AND user_id = ?'
      countParams.push(user_id)
    }
    if (start_date) {
      countSql += ' AND created_at >= ?'
      countParams.push(start_date)
    }
    if (end_date) {
      countSql += ' AND created_at <= ?'
      countParams.push(end_date)
    }
    const [countResult] = await db.query(countSql, countParams)
    
    res.json({
      success: true,
      data: {
        list: records,
        total: countResult.total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.get('/stats', async (req, res) => {
  try {
    const { user_id } = req.query
    
    const emotionStats = await db.query(`
      SELECT emotion_type, COUNT(*) as count 
      FROM emotion_records 
      WHERE user_id = ?
      GROUP BY emotion_type
    `, [user_id])
    
    const intensityStats = await db.query(`
      SELECT 
        AVG(intensity) as avg_intensity,
        MAX(intensity) as max_intensity,
        MIN(intensity) as min_intensity
      FROM emotion_records 
      WHERE user_id = ?
    `, [user_id])
    
    const recentTrend = await db.query(`
      SELECT DATE(created_at) as date, COUNT(*) as count 
      FROM emotion_records 
      WHERE user_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `, [user_id])
    
    res.json({
      success: true,
      data: {
        emotionStats,
        intensityStats: intensityStats[0],
        recentTrend
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const records = await db.query('SELECT * FROM emotion_records WHERE id = ?', [id])
    
    if (records.length === 0) {
      return res.status(404).json({ success: false, message: '记录不存在' })
    }
    
    res.json({ success: true, data: records[0] })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { user_id, emotion_type, intensity, trigger_factor, description, tags } = req.body
    const result = await db.query(
      'INSERT INTO emotion_records (user_id, emotion_type, intensity, trigger_factor, description, tags) VALUES (?, ?, ?, ?, ?, ?)',
      [user_id, emotion_type, intensity, trigger_factor, description, tags]
    )
    res.json({ success: true, message: '创建成功', data: { id: result.insertId } })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { emotion_type, intensity, trigger_factor, description, tags } = req.body
    await db.query(
      'UPDATE emotion_records SET emotion_type = ?, intensity = ?, trigger_factor = ?, description = ?, tags = ? WHERE id = ?',
      [emotion_type, intensity, trigger_factor, description, tags, id]
    )
    res.json({ success: true, message: '更新成功' })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await db.query('DELETE FROM emotion_records WHERE id = ?', [id])
    res.json({ success: true, message: '删除成功' })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

module.exports = router
