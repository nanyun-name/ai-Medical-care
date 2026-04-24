<template>
  <div class="article-detail-page">
    <div class="container" v-loading="loading">
      <el-card v-if="article">
        <div class="article-header">
          <h1 class="article-title">{{ article.title }}</h1>
          <div class="article-meta">
            <span class="category">
              <el-tag size="small">{{ article.category }}</el-tag>
            </span>
            <span class="date">{{ formatDate(article.created_at) }}</span>
            <span class="views">
              <el-icon><View /></el-icon>
              {{ article.view_count }} 阅读
            </span>
          </div>
        </div>

        <div class="article-cover" v-if="article.cover_image">
          <el-image :src="article.cover_image" fit="cover" />
        </div>

        <div class="article-content" v-html="article.content"></div>

        <div class="article-tags" v-if="article.tags">
          <el-tag v-for="tag in article.tags.split(',')" :key="tag">
            {{ tag }}
          </el-tag>
        </div>
      </el-card>

      <div class="back-btn">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { View, ArrowLeft } from '@element-plus/icons-vue'

const route = useRoute()
const loading = ref(false)
const article = ref(null)

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const fetchArticle = async () => {
  loading.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/articles/${route.params.id}`)
    const result = await response.json()
    if (result.success) {
      article.value = result.data
    }
  } catch (error) {
    console.error('获取文章失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchArticle()
})
</script>

<style lang="scss" scoped>
.article-detail-page {
  background: #f5f7fa;
  min-height: calc(100vh - 64px);
  padding: 40px 0;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 20px;
}

.article-header {
  margin-bottom: 30px;

  .article-title {
    font-size: 36px;
    margin-bottom: 20px;
    color: #303133;
  }

  .article-meta {
    display: flex;
    align-items: center;
    gap: 20px;
    color: #909399;
    font-size: 14px;

    .views {
      display: flex;
      align-items: center;
      gap: 5px;
    }
  }
}

.article-cover {
  margin-bottom: 30px;
  border-radius: 8px;
  overflow: hidden;

  .el-image {
    width: 100%;
  }
}

.article-content {
  font-size: 16px;
  line-height: 1.8;
  color: #303133;
  margin-bottom: 30px;

  :deep(p) {
    margin-bottom: 16px;
  }

  :deep(img) {
    max-width: 100%;
    border-radius: 8px;
  }
}

.article-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.back-btn {
  margin-top: 20px;
}
</style>
