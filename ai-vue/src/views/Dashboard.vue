<template>
  <div class="dashboard">
    <div class="page-header">
      <h2>数据概览</h2>
      <el-select v-model="timeRange" placeholder="选择时间范围" style="width: 150px;">
        <el-option label="今日" value="today" />
        <el-option label="本周" value="week" />
        <el-option label="本月" value="month" />
        <el-option label="全部" value="all" />
      </el-select>
    </div>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon users">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-label">用户总数</p>
            <p class="stat-value">{{ stats.totalUsers }}</p>
            <p class="stat-change positive">
              <el-icon><ArrowUp /></el-icon>
              {{ stats.newUsersToday }} 今日新增
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon conversations">
            <el-icon><ChatDotRound /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-label">咨询总数</p>
            <p class="stat-value">{{ stats.totalConversations }}</p>
            <p class="stat-change positive">
              <el-icon><ArrowUp /></el-icon>
              {{ stats.conversationsToday }} 今日
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon emotions">
            <el-icon><Edit /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-label">情绪记录</p>
            <p class="stat-value">{{ stats.totalEmotions }}</p>
            <p class="stat-change positive">
              <el-icon><ArrowUp /></el-icon>
              {{ stats.emotionsToday }} 今日
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon articles">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-label">知识文章</p>
            <p class="stat-value">{{ stats.totalArticles }}</p>
            <p class="stat-change neutral">
              {{ stats.publishedArticles }} 已发布
            </p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>情绪分布统计</span>
            </div>
          </template>
          <div class="chart-container">
            <div v-if="emotionChartData.length === 0" class="no-data">
              暂无数据
            </div>
            <div v-else class="emotion-chart">
              <div
                v-for="item in emotionChartData"
                :key="item.name"
                class="emotion-item"
              >
                <div class="emotion-bar-wrapper">
                  <span class="emotion-label">{{ item.name }}</span>
                  <div class="emotion-bar">
                    <div
                      class="emotion-bar-fill"
                      :style="{ width: item.percent + '%', background: item.color }"
                    ></div>
                  </div>
                  <span class="emotion-count">{{ item.count }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>系统状态</span>
            </div>
          </template>
          <div class="system-status">
            <div class="status-item">
              <span class="status-label">数据库</span>
              <el-tag type="success" size="small">正常</el-tag>
            </div>
            <div class="status-item">
              <span class="status-label">API服务</span>
              <el-tag type="success" size="small">正常</el-tag>
            </div>
            <div class="status-item">
              <span class="status-label">前端服务</span>
              <el-tag type="success" size="small">正常</el-tag>
            </div>
            <div class="status-item">
              <span class="status-label">内存使用</span>
              <el-progress :percentage="memoryUsage" :color="memoryColor" size="small" />
            </div>
            <div class="status-item">
              <span class="status-label">运行时间</span>
              <span class="status-value">{{ uptime }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="activity-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>最新用户</span>
              <el-button link type="primary" @click="$router.push('/back/users')">查看全部</el-button>
            </div>
          </template>
          <el-table :data="recentUsers" stripe size="small">
            <el-table-column prop="username" label="用户名" />
            <el-table-column prop="nickname" label="昵称" />
            <el-table-column prop="role" label="角色" width="80">
              <template #default="{ row }">
                <el-tag :type="row.role === 'admin' ? 'danger' : 'info'" size="small">
                  {{ row.role === 'admin' ? '管理员' : '用户' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="注册时间" width="120">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>最新咨询</span>
              <el-button link type="primary" @click="$router.push('/back/conversations')">查看全部</el-button>
            </div>
          </template>
          <el-table :data="recentConversations" stripe size="small">
            <el-table-column prop="user_id" label="用户ID" width="80" />
            <el-table-column prop="message_count" label="消息数" width="80" />
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.is_active ? 'success' : 'info'" size="small">
                  {{ row.is_active ? '进行中' : '已结束' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="120">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { User, ChatDotRound, Edit, Document, ArrowUp } from '@element-plus/icons-vue'

const timeRange = ref('week')
const stats = ref({
  totalUsers: 0,
  newUsersToday: 0,
  totalConversations: 0,
  conversationsToday: 0,
  totalEmotions: 0,
  emotionsToday: 0,
  totalArticles: 0,
  publishedArticles: 0
})

const emotionChartData = ref([])
const recentUsers = ref([])
const recentConversations = ref([])
const memoryUsage = ref(45)
const startTime = Date.now()

const memoryColor = computed(() => {
  if (memoryUsage.value > 80) return '#f56c6c'
  if (memoryUsage.value > 60) return '#e6a23c'
  return '#67c23a'
})

const uptime = computed(() => {
  const seconds = Math.floor((Date.now() - startTime) / 1000)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}小时${minutes}分钟`
})

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const fetchStats = async () => {
  try {
    const [usersRes, convRes, emotionsRes, articlesRes] = await Promise.all([
      fetch('http://localhost:3000/api/users'),
      fetch('http://localhost:3000/api/conversations'),
      fetch('http://localhost:3000/api/emotions'),
      fetch('http://localhost:3000/api/knowledge')
    ])

    const [usersData, convData, emotionsData, articlesData] = await Promise.all([
      usersRes.json(),
      convRes.json(),
      emotionsRes.json(),
      articlesRes.json()
    ])

    stats.value = {
      totalUsers: usersData.data?.total || 0,
      newUsersToday: usersData.data?.today || 0,
      totalConversations: convData.data?.total || 0,
      conversationsToday: convData.data?.today || 0,
      totalEmotions: emotionsData.data?.total || 0,
      emotionsToday: emotionsData.data?.today || 0,
      totalArticles: articlesData.data?.total || 0,
      publishedArticles: articlesData.data?.published || 0
    }

    if (emotionsData.data?.distribution) {
      const total = emotionsData.data.distribution.reduce((sum, item) => sum + item.count, 0)
      const colors = ['#67c23a', '#e6a23c', '#f56c6c', '#409eff', '#909399', '#a0cfff']
      emotionChartData.value = emotionsData.data.distribution.map((item, index) => ({
        ...item,
        color: colors[index % colors.length],
        percent: total > 0 ? Math.round((item.count / total) * 100) : 0
      }))
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const fetchRecentData = async () => {
  try {
    const [usersRes, convRes] = await Promise.all([
      fetch('http://localhost:3000/api/users?limit=5'),
      fetch('http://localhost:3000/api/conversations?limit=5')
    ])

    const [usersData, convData] = await Promise.all([
      usersRes.json(),
      convRes.json()
    ])

    recentUsers.value = usersData.data?.list || []
    recentConversations.value = convData.data?.list || []
  } catch (error) {
    console.error('获取最新数据失败:', error)
  }
}

let timer = null

onMounted(() => {
  fetchStats()
  fetchRecentData()
  timer = setInterval(() => {
    memoryUsage.value = Math.floor(40 + Math.random() * 20)
  }, 5000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style lang="scss" scoped>
.dashboard {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h2 {
      margin: 0;
    }
  }

  .stats-row {
    margin-bottom: 20px;
  }

  .stat-card {
    display: flex;
    align-items: center;
    padding: 20px;

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 20px;
      font-size: 28px;
      color: white;

      &.users {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.conversations {
        background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      }

      &.emotions {
        background: linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%);
      }

      &.articles {
        background: linear-gradient(135deg, #0ba360 0%, #3cba92 100%);
      }
    }

    .stat-info {
      .stat-label {
        margin: 0;
        font-size: 14px;
        color: #909399;
      }

      .stat-value {
        margin: 5px 0;
        font-size: 28px;
        font-weight: bold;
        color: #303133;
      }

      .stat-change {
        margin: 0;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 4px;

        &.positive {
          color: #67c23a;
        }

        &.negative {
          color: #f56c6c;
        }

        &.neutral {
          color: #909399;
        }
      }
    }
  }

  .charts-row {
    margin-bottom: 20px;
  }

  .chart-container {
    min-height: 250px;

    .no-data {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 250px;
      color: #909399;
    }

    .emotion-chart {
      padding: 10px 0;

      .emotion-item {
        margin-bottom: 20px;

        .emotion-bar-wrapper {
          display: flex;
          align-items: center;
          gap: 15px;

          .emotion-label {
            width: 80px;
            font-size: 14px;
            color: #606266;
          }

          .emotion-bar {
            flex: 1;
            height: 20px;
            background: #f5f7fa;
            border-radius: 10px;
            overflow: hidden;

            .emotion-bar-fill {
              height: 100%;
              border-radius: 10px;
              transition: width 0.5s ease;
            }
          }

          .emotion-count {
            width: 50px;
            text-align: right;
            font-size: 14px;
            font-weight: bold;
            color: #303133;
          }
        }
      }
    }
  }

  .system-status {
    .status-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f5f7fa;

      &:last-child {
        border-bottom: none;
      }

      .status-label {
        color: #606266;
      }

      .status-value {
        color: #303133;
        font-weight: bold;
      }
    }
  }

  .activity-row {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
