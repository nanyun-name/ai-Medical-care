<template>
  <div class="ai-chat-page">
    <div class="chat-container">
      <div class="chat-header">
        <h2><el-icon><ChatDotRound /></el-icon> AI心理助手</h2>
        <p>随时陪伴，倾听您的心声</p>
      </div>

      <div class="chat-history" ref="messageListRef">
        <div v-if="messages.length === 0" class="empty-state">
          <el-icon :size="64" color="#909399"><ChatDotRound /></el-icon>
          <p>您好，我是您的AI心理助手</p>
          <p>有什么想聊聊的吗？我在这里倾听您</p>
        </div>
        <div v-else class="message-list">
          <div
            v-for="(msg, index) in messages"
            :key="index"
            :class="['message', msg.sender_type]"
          >
            <div class="message-avatar">
              <el-avatar :size="40" :icon="msg.sender_type === 'ai' ? 'User' : 'UserFilled'" />
            </div>
            <div class="message-content">
              <div class="message-bubble">
                {{ msg.content }}
              </div>
              <div class="message-time">
                {{ formatTime(msg.created_at) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="chat-input">
        <el-input
          v-model="inputMessage"
          type="textarea"
          :rows="3"
          placeholder="请输入您想说的话..."
          @keydown.enter.ctrl="sendMessage"
        />
        <div class="input-actions">
          <span class="hint">按 Ctrl + Enter 发送</span>
          <el-button type="primary" :loading="sending" @click="sendMessage">
            <el-icon><Promotion /></el-icon>
            发送
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ChatDotRound, Promotion } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const messages = ref([])
const inputMessage = ref('')
const sending = ref(false)
const currentConversationId = ref(null)
const messageListRef = ref(null)

const scrollToBottom = () => {
  nextTick(() => {
    if (messageListRef.value) {
      messageListRef.value.scrollTop = messageListRef.value.scrollHeight
    }
  })
}

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

const sendMessage = async () => {
  if (!inputMessage.value.trim()) {
    ElMessage.warning('请输入内容')
    return
  }

  const userData = localStorage.getItem('user')
  if (!userData) {
    ElMessage.warning('请先登录')
    return
  }

  const user = JSON.parse(userData)
  sending.value = true
  const userMessage = inputMessage.value.trim()
  inputMessage.value = ''

  messages.value.push({
    sender_type: 'user',
    content: userMessage,
    created_at: new Date().toISOString()
  })
  scrollToBottom()

  try {
    let conversationId = currentConversationId.value

    if (!conversationId) {
      const createResponse = await fetch('http://localhost:3000/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, title: '新对话' })
      })
      const createResult = await createResponse.json()
      if (createResult.success) {
        conversationId = createResult.data.id
        currentConversationId.value = conversationId
      }
    }

    const response = await fetch('http://localhost:3000/api/conversations/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversation_id: conversationId,
        sender_type: 'user',
        content: userMessage
      })
    })

    const result = await response.json()

    if (result.success && result.data.ai_response) {
      messages.value.push({
        sender_type: 'ai',
        content: result.data.ai_response,
        created_at: new Date().toISOString()
      })
      scrollToBottom()
    }
  } catch (error) {
    console.error('发送消息失败:', error)
    ElMessage.error('发送失败，请重试')
  } finally {
    sending.value = false
  }
}

onMounted(async () => {
  const userData = localStorage.getItem('user')
  if (!userData) {
    return
  }

  const user = JSON.parse(userData)

  try {
    const response = await fetch(`http://localhost:3000/api/conversations?user_id=${user.id}`)
    const result = await response.json()
    if (result.success && result.data && result.data.length > 0) {
      const lastConversation = result.data[0]
      currentConversationId.value = lastConversation.id

      const messagesResponse = await fetch(
        `http://localhost:3000/api/conversations/${lastConversation.id}`
      )
      const messagesResult = await messagesResponse.json()
      if (messagesResult.success) {
        messages.value = messagesResult.data.messages || []
      }
    }
  } catch (error) {
    console.error('获取对话记录失败:', error)
  }
})
</script>

<style lang="scss" scoped>
.ai-chat-page {
  background: #f5f7fa;
  min-height: calc(100vh - 64px);
  padding: 40px 0;
}

.chat-container {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.chat-header {
  background: linear-gradient(135deg, #409eff 0%, #79bbff 100%);
  color: white;
  padding: 30px;
  text-align: center;

  h2 {
    margin: 0 0 10px;
    font-size: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  p {
    margin: 0;
    opacity: 0.9;
  }
}

.chat-history {
  height: 500px;
  overflow-y: auto;
  padding: 20px;

  .empty-state {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #909399;

    p {
      margin: 10px 0 0;
      font-size: 16px;
    }
  }

  .message-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .message {
    display: flex;
    gap: 15px;

    &.user {
      flex-direction: row-reverse;

      .message-content {
        align-items: flex-end;
      }

      .message-bubble {
        background: #409eff;
        color: white;
        border-radius: 18px 18px 4px 18px;
      }
    }

    &.ai {
      .message-bubble {
        background: #f0f2f5;
        color: #303133;
        border-radius: 18px 18px 18px 4px;
      }
    }

    .message-content {
      display: flex;
      flex-direction: column;
      max-width: 70%;

      .message-bubble {
        padding: 12px 18px;
        font-size: 15px;
        line-height: 1.6;
      }

      .message-time {
        font-size: 12px;
        color: #909399;
        margin-top: 5px;
      }
    }
  }
}

.chat-input {
  padding: 20px;
  border-top: 1px solid #e5e7eb;

  .input-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;

    .hint {
      font-size: 12px;
      color: #909399;
    }
  }
}
</style>
