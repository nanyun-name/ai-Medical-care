<template>
  <div class="backend-layout">
    <div class="top-header">
      <div class="header-left">
        <div class="logo">
          <el-icon :size="28"><DataAnalysis /></el-icon>
          <span>心灵港湾管理后台</span>
        </div>
      </div>
      <div class="header-right">
        <el-dropdown @command="handleCommand">
          <span class="admin-link">
            <el-avatar :size="36" :icon="UserFilled" />
            <span class="admin-name">{{ adminName }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <div class="main-wrapper">
      <aside class="sidebar">
        <el-menu :default-active="activeMenu" router class="sidebar-menu">
          <el-menu-item index="/back/dashboard">
            <el-icon><DataLine /></el-icon>
            <span>数据分析</span>
          </el-menu-item>
          <el-menu-item index="/back/knowledge">
            <el-icon><Document /></el-icon>
            <span>知识文章</span>
          </el-menu-item>
          <el-menu-item index="/back/conversations">
            <el-icon><ChatDotRound /></el-icon>
            <span>咨询记录</span>
          </el-menu-item>
          <el-menu-item index="/back/emotions">
            <el-icon><Edit /></el-icon>
            <span>情绪日志</span>
          </el-menu-item>
        </el-menu>
      </aside>

      <main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DataLine, Document, ChatDotRound, Edit, UserFilled, ArrowDown, DataAnalysis } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => route.path)
const adminName = ref('管理员')

onMounted(() => {
  const user = localStorage.getItem('user')
  if (user) {
    const userData = JSON.parse(user)
    adminName.value = userData.nickname || userData.username || '管理员'
  }
})

const handleCommand = (command) => {
  if (command === 'logout') {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('isAdmin')
    ElMessage.success('已退出登录')
    router.push('/')
  } else if (command === 'profile') {
    router.push('/back/profile')
  }
}
</script>

<style lang="scss" scoped>
.backend-layout {
  min-height: 100vh;
  background: #f0f2f5;
}

.top-header {
  height: 64px;
  background: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 100;

  .header-left {
    display: flex;
    align-items: center;

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 20px;
      font-weight: bold;
      color: #409eff;

      .el-icon {
        color: #56ab2f;
      }
    }
  }

  .header-right {
    display: flex;
    align-items: center;

    .admin-link {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      padding: 6px 12px;
      border-radius: 8px;
      transition: background 0.3s;

      &:hover {
        background: #f5f7fa;
      }

      .admin-name {
        color: #303133;
        font-size: 14px;
      }

      .el-icon {
        color: #909399;
      }
    }
  }
}

.main-wrapper {
  display: flex;
  min-height: calc(100vh - 64px);
}

.sidebar {
  width: 240px;
  background: white;
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 64px;
  height: calc(100vh - 64px);
  overflow-y: auto;
  border-right: 1px solid #e8e8e8;

  .sidebar-menu {
    border: none;
    flex: 1;

    :deep(.el-menu-item) {
      height: 56px;
      line-height: 56px;
      margin: 4px 12px;
      border-radius: 8px;
      color: #606266;

      &:hover {
        background: #e8f4ff;
        color: #409eff;
      }

      &.is-active {
        background: linear-gradient(135deg, #409eff 0%, #79bbff 100%);
        color: white;

        .el-icon {
          color: white;
        }
      }

      .el-icon {
        margin-right: 12px;
        font-size: 20px;
      }
    }
  }
}

.main-content {
  flex: 1;
  padding: 24px;
  min-width: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
