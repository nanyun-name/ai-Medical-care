<template>
  <div class="emotion-diary-page">
    <div class="container">
      <div class="page-header">
        <h1><el-icon><Edit /></el-icon> 情绪日记</h1>
        <p>记录每日情绪变化，了解自己的内心世界</p>
      </div>

      <div class="action-bar">
        <el-button type="primary" @click="showRecordDialog = true">
          <el-icon><Plus /></el-icon>
          记录今日情绪
        </el-button>
      </div>

      <div class="stats-cards">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card class="stat-card">
              <div class="stat-value">{{ stats.totalRecords }}</div>
              <div class="stat-label">记录总数</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card">
              <div class="stat-value">{{ stats.avgIntensity }}</div>
              <div class="stat-label">平均强度</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card">
              <div class="stat-value">{{ stats.topEmotion }}</div>
              <div class="stat-label">最常见情绪</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card">
              <div class="stat-value">{{ stats.thisWeek }}</div>
              <div class="stat-label">本周记录</div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <el-card class="records-list" v-loading="loading">
        <template #header>
          <div class="card-header">
            <span>情绪记录</span>
          </div>
        </template>
        <div v-if="records.length === 0" class="empty-state">
          <el-icon :size="64" color="#909399"><Document /></el-icon>
          <p>暂无记录</p>
          <p>开始记录您的第一个情绪日记吧</p>
        </div>
        <div v-else class="record-items">
          <div
            v-for="record in records"
            :key="record.id"
            class="record-item"
          >
            <div class="record-header">
              <div class="emotion-tag" :style="{ backgroundColor: getEmotionColor(record.emotion_type) }">
                {{ record.emotion_type }}
              </div>
              <div class="intensity">
                强度: <el-rate v-model="record.intensity" disabled size="small" />
              </div>
              <div class="record-date">{{ formatDate(record.created_at) }}</div>
              <el-button link type="danger" size="small" @click="handleDelete(record.id)">删除</el-button>
              <el-button link type="primary" size="small" @click="handleEdit(record)">修改</el-button>
            </div>
            <div class="record-body" v-if="record.description">
              <p>{{ record.description }}</p>
            </div>
            <div class="record-tags" v-if="record.tags">
              <el-tag v-for="tag in record.tags.split(',')" :key="tag" size="small">
                {{ tag }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <el-dialog v-model="showRecordDialog" title="记录情绪" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="情绪类型">
          <el-select v-model="form.emotion_type" placeholder="请选择情绪类型">
            <el-option label="开心" value="开心" />
            <el-option label="平静" value="平静" />
            <el-option label="焦虑" value="焦虑" />
            <el-option label="悲伤" value="悲伤" />
            <el-option label="愤怒" value="愤怒" />
            <el-option label="恐惧" value="恐惧" />
            <el-option label="惊讶" value="惊讶" />
          </el-select>
        </el-form-item>
        <el-form-item label="情绪强度">
          <el-slider v-model="form.intensity" :min="1" :max="10" show-input />
        </el-form-item>
        <el-form-item label="触发因素">
          <el-input v-model="form.trigger_factor" placeholder="是什么触发了这种情绪？" />
        </el-form-item>
        <el-form-item label="详细描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="详细描述您的感受..."
          />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="form.tags" placeholder="多个标签用逗号分隔" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRecordDialog = false">取消</el-button>
        <el-button type="primary" @click="submitRecord">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showEditDialog" title="修改情绪记录" width="600px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="情绪类型">
          <el-select v-model="editForm.emotion_type" placeholder="请选择情绪类型">
            <el-option label="开心" value="开心" />
            <el-option label="平静" value="平静" />
            <el-option label="焦虑" value="焦虑" />
            <el-option label="悲伤" value="悲伤" />
            <el-option label="愤怒" value="愤怒" />
            <el-option label="恐惧" value="恐惧" />
            <el-option label="惊讶" value="惊讶" />
          </el-select>
        </el-form-item>
        <el-form-item label="情绪强度">
          <el-slider v-model="editForm.intensity" :min="1" :max="10" show-input />
        </el-form-item>
        <el-form-item label="触发因素">
          <el-input v-model="editForm.trigger_factor" placeholder="是什么触发了这种情绪？" />
        </el-form-item>
        <el-form-item label="详细描述">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="4"
            placeholder="详细描述您的感受..."
          />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="editForm.tags" placeholder="多个标签用逗号分隔" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { Edit, Plus, Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const records = ref([])
const showRecordDialog = ref(false)
const showEditDialog = ref(false)
const editingId = ref(null)
const stats = ref({
  totalRecords: 0,
  avgIntensity: 0,
  topEmotion: '-',
  thisWeek: 0
})

const form = reactive({
  emotion_type: '',
  intensity: 5,
  trigger_factor: '',
  description: '',
  tags: ''
})

const editForm = reactive({
  emotion_type: '',
  intensity: 5,
  trigger_factor: '',
  description: '',
  tags: ''
})

const emotionColors = {
  '开心': '#67C23A',
  '平静': '#909399',
  '焦虑': '#E6A23C',
  '悲伤': '#409EFF',
  '愤怒': '#F56C6C',
  '恐惧': '#9C27B0',
  '惊讶': '#00BCD4'
}

const getEmotionColor = (emotion) => {
  return emotionColors[emotion] || '#909399'
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const fetchRecords = async () => {
  const userData = localStorage.getItem('user')
  if (!userData) {
    ElMessage.warning('请先登录')
    return
  }

  const user = JSON.parse(userData)
  const userId = user.id

  loading.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/emotions?user_id=${userId}`)
    const result = await response.json()
    if (result.success) {
      records.value = result.data.list
    }

    const statsResponse = await fetch(`http://localhost:3000/api/emotions/stats?user_id=${userId}`)
    const statsResult = await statsResponse.json()
    if (statsResult.success) {
      const { emotionStats, intensityStats } = statsResult.data
      stats.value.totalRecords = records.value.length
      stats.value.avgIntensity = intensityStats?.avg_intensity ? Number(intensityStats.avg_intensity).toFixed(1) : 0
      stats.value.topEmotion = emotionStats?.[0]?.emotion_type || '-'
      stats.value.thisWeek = records.value.filter(r => {
        const recordDate = new Date(r.created_at)
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return recordDate >= weekAgo
      }).length
    }
  } catch (error) {
    console.error('获取记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleEdit = (record) => {
  editingId.value = record.id
  editForm.emotion_type = record.emotion_type
  editForm.intensity = record.intensity
  editForm.trigger_factor = record.trigger_factor || ''
  editForm.description = record.description || ''
  editForm.tags = record.tags || ''
  showEditDialog.value = true
}

const submitEdit = async () => {
  if (!editForm.emotion_type) {
    ElMessage.warning('请选择情绪类型')
    return
  }

  try {
    const response = await fetch(`http://localhost:3000/api/emotions/${editingId.value}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm)
    })
    const result = await response.json()
    if (result.success) {
      ElMessage.success('修改成功')
      showEditDialog.value = false
      fetchRecords()
    } else {
      ElMessage.error(result.message || '修改失败')
    }
  } catch (error) {
    ElMessage.error('修改失败')
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这条情绪记录吗？', '提示', {
      type: 'warning'
    })
    const response = await fetch(`http://localhost:3000/api/emotions/${id}`, {
      method: 'DELETE'
    })
    const result = await response.json()
    if (result.success) {
      ElMessage.success('删除成功')
      fetchRecords()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

const submitRecord = async () => {
  if (!form.emotion_type) {
    ElMessage.warning('请选择情绪类型')
    return
  }

  const userData = localStorage.getItem('user')
  if (!userData) {
    ElMessage.warning('请先登录')
    return
  }

  const user = JSON.parse(userData)

  try {
    const response = await fetch('http://localhost:3000/api/emotions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, user_id: user.id })
    })
    const result = await response.json()
    if (result.success) {
      ElMessage.success('记录成功')
      showRecordDialog.value = false
      fetchRecords()
      Object.assign(form, {
        emotion_type: '',
        intensity: 5,
        trigger_factor: '',
        description: '',
        tags: ''
      })
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败')
  }
}

onMounted(() => {
  fetchRecords()
})
</script>

<style lang="scss" scoped>
.emotion-diary-page {
  background: #f5f7fa;
  min-height: calc(100vh - 64px);
  padding: 40px 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  margin-bottom: 30px;

  h1 {
    font-size: 32px;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 10px;
    color: #303133;
  }

  p {
    color: #606266;
    font-size: 16px;
  }
}

.action-bar {
  margin-bottom: 20px;
}

.stats-cards {
  margin-bottom: 30px;

  .stat-card {
    text-align: center;

    .stat-value {
      font-size: 32px;
      font-weight: bold;
      color: #409eff;
      margin-bottom: 10px;
    }

    .stat-label {
      color: #606266;
      font-size: 14px;
    }
  }
}

.records-list {
  .card-header {
    font-size: 18px;
    font-weight: bold;
  }

  .empty-state {
    text-align: center;
    padding: 60px 0;
    color: #909399;

    p {
      margin: 10px 0;
    }
  }

  .record-items {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .record-item {
    padding: 20px;
    border-bottom: 1px solid #ebeef5;

    &:last-child {
      border-bottom: none;
    }

    .record-header {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 10px;

      .emotion-tag {
        padding: 4px 12px;
        border-radius: 4px;
        color: white;
        font-size: 14px;
      }

      .intensity {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #606266;
      }

      .record-date {
        margin-left: auto;
        color: #909399;
        font-size: 14px;
      }
    }

    .record-body {
      margin-bottom: 10px;

      p {
        color: #303133;
        line-height: 1.6;
      }
    }

    .record-tags {
      display: flex;
      gap: 8px;
    }
  }
}
</style>
