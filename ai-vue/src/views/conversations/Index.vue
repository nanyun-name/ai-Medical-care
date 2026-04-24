<template>
  <div class="conversations-admin">
    <div class="page-header">
      <h2>咨询记录管理</h2>
    </div>

    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="conversation-list">
          <template #header>
            <span>对话列表</span>
          </template>
          <div
            v-for="conv in conversations"
            :key="conv.id"
            :class="['conversation-item', { active: selectedId === conv.id }]"
            @click="selectConversation(conv.id)"
          >
            <div class="conv-title">{{ conv.title }}</div>
            <div class="conv-preview">{{ conv.last_message }}</div>
            <div class="conv-time">{{ formatDate(conv.updated_at) }}</div>
          </div>
          <div v-if="conversations.length === 0" class="empty">
            暂无对话记录
          </div>
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card class="message-detail" v-loading="loading">
          <template #header>
            <div class="detail-header">
              <span>对话详情</span>
              <el-button
                type="danger"
                size="small"
                @click="handleDelete"
                v-if="selectedId"
              >
                删除对话
              </el-button>
            </div>
          </template>

          <div v-if="!selectedId" class="empty-state">
            <el-icon :size="64" color="#909399"><ChatDotRound /></el-icon>
            <p>请选择一个对话查看详情</p>
          </div>

          <div v-else class="message-list">
            <div
              v-for="msg in messages"
              :key="msg.id"
              :class="['message-item', msg.sender_type]"
            >
              <div class="message-avatar">
                <el-avatar :size="36" :icon="msg.sender_type === 'ai' ? 'User' : 'UserFilled'" />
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
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ChatDotRound } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const conversations = ref([])
const messages = ref([])
const selectedId = ref(null)

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

const fetchConversations = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/conversations')
    const result = await response.json()
    if (result.success) {
      conversations.value = result.data
    }
  } catch (error) {
    console.error('获取对话列表失败:', error)
  }
}

const selectConversation = async (id) => {
  selectedId.value = id
  loading.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/conversations/${id}`)
    const result = await response.json()
    if (result.success) {
      messages.value = result.data.messages
    }
  } catch (error) {
    console.error('获取消息失败:', error)
  } finally {
    loading.value = false
  }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除这个对话吗？', '提示', {
      type: 'warning'
    })
    const response = await fetch(`http://localhost:3000/api/conversations/${selectedId.value}`, {
      method: 'DELETE'
    })
    const result = await response.json()
    if (result.success) {
      ElMessage.success('删除成功')
      selectedId.value = null
      messages.value = []
      fetchConversations()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

onMounted(() => {
  fetchConversations()
})
</script>

<style lang="scss" scoped>
.conversations-admin {
  height: 100%;

  .page-header {
    margin-bottom: 20px;

    h2 {
      margin: 0;
    }
  }

  .conversation-list {
    height: calc(100vh - 200px);
    overflow-y: auto;

    .conversation-item {
      padding: 15px;
      border-bottom: 1px solid #ebeef5;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        background: #f5f7fa;
      }

      &.active {
        background: #ecf5ff;
        border-left: 3px solid #409eff;
      }

      .conv-title {
        font-weight: bold;
        margin-bottom: 5px;
        color: #303133;
      }

      .conv-preview {
        font-size: 12px;
        color: #909399;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        margin-bottom: 5px;
      }

      .conv-time {
        font-size: 11px;
        color: #c0c4cc;
      }
    }

    .empty {
      text-align: center;
      padding: 40px;
      color: #909399;
    }
  }

  .message-detail {
    height: calc(100vh - 200px);
    display: flex;
    flex-direction: column;

    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .empty-state {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #909399;

      p {
        margin-top: 15px;
      }
    }

    .message-list {
      flex: 1;
      overflow-y: auto;
      padding: 20px;

      .message-item {
        display: flex;
        gap: 12px;
        margin-bottom: 20px;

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
            font-size: 14px;
            line-height: 1.6;
          }

          .message-time {
            font-size: 11px;
            color: #909399;
            margin-top: 5px;
          }
        }
      }
    }
  }
}
</style>
