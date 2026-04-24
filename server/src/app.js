const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const dbConfig = require('./config/database')

const app = express()

app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

app.use('/api/users', require('./routes/users'))
app.use('/api/articles', require('./routes/articles'))
app.use('/api/conversations', require('./routes/conversations'))
app.use('/api/emotions', require('./routes/emotions'))
app.use('/api/knowledge', require('./routes/knowledge'))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '心理健康AI助手服务运行中' })
})

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ success: false, message: '服务器内部错误' })
})

const PORT = dbConfig.server.port || 3000

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`)
})
