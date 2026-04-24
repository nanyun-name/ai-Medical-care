<template>
  <div class="home-page">
    <div class="hero-section">
      <div class="container">
        <h1 class="hero-title">用AI守护您的心理健康</h1>
        <p class="hero-subtitle">
          专业的AI心理助手，7×24小时为您提供情绪支持、心理咨询和心理健康知识
        </p>
        <div class="hero-actions">
          <el-button type="primary" size="large" @click="$router.push('/ai-chat')">
            <el-icon><ChatDotRound /></el-icon>
            开始咨询
          </el-button>
          <el-button size="large" @click="$router.push('/knowledge')">
            <el-icon><Reading /></el-icon>
            了解更多
          </el-button>
        </div>
      </div>
    </div>

    <div class="features-section">
      <div class="container">
        <h2 class="section-title">我们的服务</h2>
        <el-row :gutter="30">
          <el-col :span="6">
            <div class="feature-card" @click="$router.push('/ai-chat')">
              <el-icon :size="48" class="feature-icon"><ChatDotRound /></el-icon>
              <h3>AI智能咨询</h3>
              <p>随时随地与AI进行对话，获得专业的心理支持和建议</p>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="feature-card" @click="$router.push('/emotion-diary')">
              <el-icon :size="48" class="feature-icon"><Edit /></el-icon>
              <h3>情绪日记</h3>
              <p>记录每日情绪变化，追踪心理状态，提升自我认知</p>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="feature-card" @click="$router.push('/knowledge')">
              <el-icon :size="48" class="feature-icon"><Reading /></el-icon>
              <h3>心理知识库</h3>
              <p>丰富的心理健康知识，帮助您了解心理学原理</p>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="feature-card">
              <el-icon :size="48" class="feature-icon"><User /></el-icon>
              <h3>专业支持</h3>
              <p>如果您需要更专业的帮助，我们会为您推荐合适的资源</p>
            </div>
          </el-col>
        </el-row>
      </div>
    </div>

    <div class="articles-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">最新文章</h2>
          <el-button link @click="$router.push('/knowledge')">查看更多</el-button>
        </div>
        <el-row :gutter="20" v-loading="loading">
          <el-col :span="8" v-for="article in articles" :key="article.id">
            <el-card class="article-card" shadow="hover" @click="$router.push(`/articles/${article.id}`)">
              <div class="article-cover" v-if="article.cover_image">
                <el-image :src="article.cover_image" fit="cover" />
              </div>
              <div class="article-content">
                <h3 class="article-title">{{ article.title }}</h3>
                <p class="article-summary">{{ article.summary }}</p>
                <div class="article-meta">
                  <span class="article-category">{{ article.category }}</span>
                  <span class="article-date">{{ formatDate(article.created_at) }}</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>

    <div class="cta-section">
      <div class="container">
        <h2>准备好开始您的心理健康之旅了吗？</h2>
        <p>立即体验AI心理助手，让我们一起守护您的心理健康</p>
        <el-button type="primary" size="large" @click="$router.push('/ai-chat')">
          立即开始
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ChatDotRound, Edit, Reading, User } from '@element-plus/icons-vue'

const loading = ref(false)
const articles = ref([])

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const fetchArticles = async () => {
  loading.value = true
  try {
    const response = await fetch('http://localhost:3000/api/articles?pageSize=3')
    const result = await response.json()
    if (result.success) {
      articles.value = result.data.list
    }
  } catch (error) {
    console.error('获取文章失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchArticles()
})
</script>

<style lang="scss" scoped>
.home-page {
  background: #f5f7fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.hero-section {
  background: linear-gradient(135deg, #409eff 0%, #a8e063 100%);
  color: white;
  padding: 100px 0;

  .container {
    text-align: center;
  }

  .hero-title {
    font-size: 48px;
    font-weight: bold;
    margin-bottom: 20px;
  }

  .hero-subtitle {
    font-size: 20px;
    opacity: 0.9;
    margin-bottom: 40px;
    max-width: 600px;
    margin-left: auto;
    margin-right: auto;
  }

  .hero-actions {
    display: flex;
    gap: 20px;
    justify-content: center;

    .el-button {
      padding: 20px 40px;
      font-size: 18px;
    }
  }
}

.features-section {
  padding: 80px 0;

  .section-title {
    text-align: center;
    font-size: 36px;
    margin-bottom: 50px;
    color: #303133;
  }

  .feature-card {
    background: white;
    padding: 40px 30px;
    border-radius: 12px;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-10px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    }

    .feature-icon {
      color: #409eff;
      margin-bottom: 20px;
    }

    h3 {
      font-size: 22px;
      margin-bottom: 15px;
      color: #303133;
    }

    p {
      color: #606266;
      line-height: 1.6;
    }
  }
}

.articles-section {
  padding: 60px 0;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;

    .section-title {
      font-size: 28px;
      color: #303133;
      margin: 0;
    }
  }

  .article-card {
    cursor: pointer;
    margin-bottom: 20px;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-5px);
    }

    .article-cover {
      height: 180px;
      margin-bottom: 15px;
      border-radius: 4px;
      overflow: hidden;

      .el-image {
        width: 100%;
        height: 100%;
      }
    }

    .article-title {
      font-size: 18px;
      margin-bottom: 10px;
      color: #303133;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .article-summary {
      font-size: 14px;
      color: #606266;
      margin-bottom: 15px;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      height: 40px;
    }

    .article-meta {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #909399;

      .article-category {
        background: #f0f2f5;
        padding: 2px 8px;
        border-radius: 4px;
      }
    }
  }
}

.cta-section {
  background: linear-gradient(135deg, #409eff 0%, #79bbff 100%);
  color: white;
  padding: 80px 0;
  text-align: center;

  h2 {
    font-size: 32px;
    margin-bottom: 15px;
  }

  p {
    font-size: 18px;
    opacity: 0.9;
    margin-bottom: 30px;
  }

  .el-button {
    padding: 15px 50px;
    font-size: 18px;
  }
}
</style>
