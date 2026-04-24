<template>
  <div class="knowledge-page">
    <div class="container">
      <div class="page-header">
        <h1><el-icon><Reading /></el-icon> 心理健康知识库</h1>
        <p>了解心理学知识，关注心理健康</p>
      </div>

      <div class="categories">
        <el-tag
          v-for="cat in categories"
          :key="cat"
          :type="selectedCategory === cat ? 'primary' : 'info'"
          @click="selectedCategory = selectedCategory === cat ? '' : cat"
          class="category-tag"
        >
          {{ cat }}
        </el-tag>
      </div>

      <el-row :gutter="20" v-loading="loading">
        <el-col :span="8" v-for="item in knowledgeList" :key="item.id">
          <el-card class="knowledge-card" shadow="hover" @click="$router.push(`/knowledge/${item.id}`)">
            <div class="card-header">
              <el-tag size="small" type="info">{{ item.category }}</el-tag>
              <el-tag v-if="item.is_featured" size="small" type="warning">精选</el-tag>
            </div>
            <h3 class="card-title">{{ item.title }}</h3>
            <p class="card-summary">{{ item.content.substring(0, 100) }}...</p>
            <div class="card-tags" v-if="item.tags">
              <el-tag v-for="tag in item.tags.split(',').slice(0, 3)" :key="tag" size="small">
                {{ tag }}
              </el-tag>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <div class="pagination" v-if="total > 0">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          @current-change="fetchKnowledge"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { Reading } from '@element-plus/icons-vue'

const loading = ref(false)
const knowledgeList = ref([])
const categories = ref([])
const selectedCategory = ref('')
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)

const fetchKnowledge = async () => {
  loading.value = true
  try {
    let url = `http://localhost:3000/api/knowledge?page=${currentPage.value}&pageSize=${pageSize.value}`
    if (selectedCategory.value) {
      url += `&category=${selectedCategory.value}`
    }
    const response = await fetch(url)
    const result = await response.json()
    if (result.success) {
      knowledgeList.value = result.data.list
      total.value = result.data.total
    }
  } catch (error) {
    console.error('获取知识库失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchCategories = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/knowledge/categories')
    const result = await response.json()
    if (result.success) {
      categories.value = result.data
    }
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

watch(selectedCategory, () => {
  currentPage.value = 1
  fetchKnowledge()
})

onMounted(() => {
  fetchKnowledge()
  fetchCategories()
})
</script>

<style lang="scss" scoped>
.knowledge-page {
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
  text-align: center;

  h1 {
    font-size: 32px;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: #303133;
  }

  p {
    color: #606266;
    font-size: 16px;
  }
}

.categories {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  flex-wrap: wrap;
  justify-content: center;

  .category-tag {
    cursor: pointer;
    padding: 8px 16px;
    font-size: 14px;
  }
}

.knowledge-card {
  cursor: pointer;
  margin-bottom: 20px;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-5px);
  }

  .card-header {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  .card-title {
    font-size: 18px;
    margin-bottom: 10px;
    color: #303133;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .card-summary {
    font-size: 14px;
    color: #606266;
    margin-bottom: 12px;
    line-height: 1.6;
  }

  .card-tags {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}
</style>
