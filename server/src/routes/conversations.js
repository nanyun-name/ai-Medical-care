const express = require('express')
const router = express.Router()
const db = require('../config/db')
const axios = require('axios')

const DOUBAO_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
const DOUBAO_API_KEY = process.env.DOUBAO_API_KEY || 'your-api-key-here'

router.get('/', async (req, res) => {
  try {
    const { user_id, limit } = req.query
    let sql = 'SELECT * FROM conversations'
    const params = []

    if (user_id) {
      sql += ' WHERE user_id = ?'
      params.push(user_id)
    }

    sql += ' ORDER BY updated_at DESC'

    if (limit) {
      sql += ' LIMIT ?'
      params.push(parseInt(limit))
    }

    const conversations = await db.query(sql, params)
    res.json({ success: true, data: conversations })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const conversations = await db.query('SELECT * FROM conversations WHERE id = ?', [id])

    if (conversations.length === 0) {
      return res.status(404).json({ success: false, message: '对话不存在' })
    }

    const messages = await db.query(
      'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
      [id]
    )

    res.json({
      success: true,
      data: {
        ...conversations[0],
        messages
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { user_id, title } = req.body
    const result = await db.query(
      'INSERT INTO conversations (user_id, title) VALUES (?, ?)',
      [user_id, title || '新对话']
    )
    res.json({ success: true, message: '创建成功', data: { id: result.insertId } })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

router.post('/messages', async (req, res) => {
  try {
    const { conversation_id, sender_type, content } = req.body

    const result = await db.query(
      'INSERT INTO messages (conversation_id, sender_type, content) VALUES (?, ?, ?)',
      [conversation_id, sender_type, content]
    )

    await db.query(
      'UPDATE conversations SET last_message = ?, updated_at = NOW() WHERE id = ?',
      [content, conversation_id]
    )

    let aiResponse = ''
    if (sender_type === 'user') {
      aiResponse = generateAIResponse(content)
      await db.query(
        'INSERT INTO messages (conversation_id, sender_type, content) VALUES (?, ?, ?)',
        [conversation_id, 'ai', aiResponse]
      )
    }

    res.json({
      success: true,
      data: {
        message_id: result.insertId,
        ai_response: aiResponse
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

const callDoubaoAI = async (userMessage) => {
  const https = require('https')

  const agent = new https.Agent({
    rejectUnauthorized: false
  })

  const response = await axios.post(
    DOUBAO_API_URL,
    {
      model: 'doubao-pro-32k',
      messages: [
        {
          role: 'user',
          content: userMessage
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DOUBAO_API_KEY}`
      },
      httpsAgent: agent,
      timeout: 30000
    }
  )

  if (response.data && response.data.choices && response.data.choices[0]) {
    return response.data.choices[0].message.content
  }

  return '抱歉，我没有获得有效的回复。'
}

const generateAIResponse = (userMessage) => {
  const responses = [
    '感谢你的分享，我能理解你的感受。请继续说下去，我会认真倾听。',
    '你提到的这些情况很常见，很多人都会有类似的经历。你想更详细地聊聊吗？',
    '听起来你正在经历一些挑战。我建议你试着深呼吸，让自己冷静下来，我们可以一起想办法。',
    '我很高兴你愿意分享这些。你的感受是完全可以理解的，让我们一起探讨如何应对。',
    '记住，你并不孤单。有这样的情绪是完全正常的，让我们一起来面对和解决。'
  ]

  const randomIndex = Math.floor(Math.random() * responses.length)
  return responses[randomIndex]
}

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await db.query('DELETE FROM messages WHERE conversation_id = ?', [id])
    await db.query('DELETE FROM conversations WHERE id = ?', [id])
    res.json({ success: true, message: '删除成功' })
  } catch (error) {
    res.status(500).json({ success: false, message: '服务器错误' })
  }
})

module.exports = router
