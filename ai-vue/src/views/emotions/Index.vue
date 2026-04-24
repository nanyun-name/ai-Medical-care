<template>
  <div class="emotions-admin">
    <div class="page-header">
      <h2>情绪日志管理</h2>
    </div>

    <el-row :gutter="20" class="stats-row">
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
          <div class="stat-value">{{ stats.thisMonth }}</div>
          <div class="stat-label">本月记录</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="emotion-chart">
      <template #header>
        <span>情绪分布统计</span>
      </template>
      <div class="chart-container" v-if="emotionStats.length > 0">
        <div
          v-for="item in emotionStats"
          :key="item.emotion_type"
          class="emotion-bar"
        >
          <div class="bar-label">{{ item.emotion_type }}</div>
          <div class="bar-wrapper">
            <div
              class="bar-fill"
              :style="{
                width: (item.count / maxEmotionCount * 100) + '%',
                backgroundColor: getEmotionColor(item.emotion_type)
              }"
            ></div>
          </div>
          <div class="bar-count">{{ item.count }}</div>
        </div>
      </div>
      <div v-else class="empty-chart">
        暂无数据
      </div>
    </el-card>

    <el-card class="records-table" v-loading="loading">
      <template #header>
        <span>情绪记录列表</span>
      </template>
      <el-table :data="records" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="情绪类型" width="120">
          <template #default="{ row }">
            <el-tag :style="{ backgroundColor: getEmotionColor(row.emotion_type), border: 'none', color: 'white' }">
              {{ row.emotion_type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="强度" width="150">
          <template #default="{ row }">
            <el-rate v-model="row.intensity" disabled size="small" />
          </template>
        </el-table-column>
        <el-table-column prop="trigger_factor" label="触发因素" min-width="150" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="created_at" label="时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          @current-change="fetchRecords"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const records = ref([])
const stats = ref({
  totalRecords: 0,
  avgIntensity: 0,
  topEmotion: '-',
  thisMonth: 0
})
const emotionStats = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const maxEmotionCount = computed(() => {
  return Math.max(...emotionStats.value.map(e => e.count), 1)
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
  loading.value = true
  try {
    const response = await fetch(
      `http://localhost:3000/api/emotions?page=${currentPage.value}&pageSize=${pageSize.value}`
    )
    const result = await response.json()
    if (result.success) {
      records.value = result.data.list
      total.value = result.data.total
    }
  } catch (error) {
    console.error('获取记录失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/emotions/stats?user_id=1')
    const result = await response.json()
    if (result.success) {
      emotionStats.value = result.data.emotionStats || []
      stats.value.avgIntensity = result.data.intensityStats?.avg_intensity?.toFixed(1) || 0
      stats.value.topEmotion = emotionStats.value[0]?.emotion_type || '-'
      stats.value.totalRecords = records.value.length
      stats.value.thisMonth = records.value.filter(r => {
        const recordDate = new Date(r.created_at)
        const now = new Date()
        return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear()
      }).length
    }
  } catch (error) {
    console.error('获取统计失败:', error)
  }
}

const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
      type: 'warning'
    })
    const response = await fetch(`http://localhost:3000/api/emotions/${id}`, {
      method: 'DELETE'
    })
    const result = await response.json()
    if (result.success) {
      ElMessage.success('删除成功')
      fetchRecords()
      fetchStats()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

onMounted(() => {
  fetchRecords()
  fetchStats()
})
</script>

<style lang="scss" scoped>
.emotions-admin {
  .page-header {
    margin-bottom: 20px;

    h2 {
      margin: 0;
    }
  }

  .stats-row {
    margin-bottom: 20px;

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

  .emotion-chart {
    margin-bottom: 20px;

    .chart-container {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .emotion-bar {
      display: flex;
      align-items: center;
      gap: 15px;

      .bar-label {
        width: 80px;
        font-size: 14px;
        color: #606266;
      }

      .bar-wrapper {
        flex: 1;
        height: 24px;
        background: #f5f7fa;
        border-radius: 4px;
        overflow: hidden;

        .bar-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.5s ease;
        }
      }

      .bar-count {
        width: 40px;
        text-align: right;
        font-weight: bold;
        color: #303133;
      }
    }

    .empty-chart {
      text-align: center;
      padding: 40px;
      color: #909399;
    }
  }

  .records-table {
    .pagination {
      display: flex;
      justify-content: center;
      margin-top: 20px;
    }
  }
}
</style>
