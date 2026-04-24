<template>
  <div class="knowledge-detail-page">
    <div class="container" v-loading="loading">
      <el-card v-if="knowledge">
        <div class="knowledge-header">
          <div class="header-tags">
            <el-tag type="info">{{ knowledge.category }}</el-tag>
            <el-tag v-if="knowledge.is_featured" type="warning">精选</el-tag>
          </div>
          <h1 class="knowledge-title">{{ knowledge.title }}</h1>
          <div class="knowledge-meta">
            <span class="date">发布于: {{ formatDate(knowledge.created_at) }}</span>
          </div>
        </div>

        <div class="knowledge-content" v-html="knowledge.content"></div>

        <div class="knowledge-tags" v-if="knowledge.tags">
          <el-tag v-for="tag in knowledge.tags.split(',')" :key="tag">
            {{ tag }}
          </el-tag>
        </div>
      </el-card>

      <div class="back-btn">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>
          返回知识库
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'

const route = useRoute()
const loading = ref(false)
const knowledge = ref(null)

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const fetchKnowledge = async () => {
  loading.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/knowledge/${route.params.id}`)
    const result = await response.json()
    if (result.success) {
      knowledge.value = result.data
    }
  } catch (error) {
    console.error('获取知识详情失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchKnowledge()
})
</script>

<style lang="scss" scoped>
.knowledge-detail-page {
  background: #f5f7fa;
  min-height: calc(100vh - 64px);
  padding: 40px 0;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 20px;
}

.knowledge-header {
  margin-bottom: 30px;

  .header-tags {
    display: flex;
    gap: 10px;
    margin-bottom: 15px;
  }

  .knowledge-title {
    font-size: 36px;
    margin-bottom: 15px;
    color: #303133;
  }

  .knowledge-meta {
    color: #909399;
    font-size: 14px;
  }
}

.knowledge-content {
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

.knowledge-tags {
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
