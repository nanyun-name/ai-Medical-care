<template>
  <div class="front-layout">
    <div class="top-header">
      <div class="header-left">
        <div class="logo" @click="$router.push('/')">
          <el-icon :size="28"><Monitor /></el-icon>
          <span>心灵港湾</span>
        </div>
      </div>
      <div class="header-right">
        <template v-if="isLoggedIn">
          <el-dropdown @command="handleUserCommand">
            <span class="user-link">
              <el-avatar :size="36" :src="userInfo?.avatar">{{ userInfo?.nickname?.[0] }}</el-avatar>
              <span class="username">{{ userInfo?.nickname }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button type="primary" @click="showLoginDialog = true">
            <el-icon><User /></el-icon>
            登录
          </el-button>
        </template>
      </div>
    </div>

    <div class="main-wrapper">
      <aside class="sidebar">
        <el-menu :default-active="activeMenu" router class="sidebar-menu">
          <el-menu-item index="/">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/ai-chat">
            <el-icon><ChatDotRound /></el-icon>
            <span>AI咨询</span>
          </el-menu-item>
          <el-menu-item index="/emotion-diary">
            <el-icon><Edit /></el-icon>
            <span>情绪日记</span>
          </el-menu-item>
          <el-menu-item index="/knowledge">
            <el-icon><Collection /></el-icon>
            <span>知识库</span>
          </el-menu-item>
        </el-menu>

        <div class="sidebar-footer" v-if="isLoggedIn">
          <div class="user-stats">
            <div class="stat-item">
              <span class="stat-value">{{ userStats.emotionCount }}</span>
              <span class="stat-label">情绪记录</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ userStats.chatCount }}</span>
              <span class="stat-label">对话次数</span>
            </div>
          </div>
        </div>
      </aside>

      <main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>

    <el-dialog v-model="showLoginDialog" title="登录" width="400px" center>
      <el-tabs v-model="loginType" class="login-tabs">
        <el-tab-pane label="用户登录" name="user">
          <el-form :model="userForm" class="login-form">
            <el-form-item>
              <el-input v-model="userForm.username" placeholder="用户名" prefix-icon="User" />
            </el-form-item>
            <el-form-item>
              <el-input v-model="userForm.password" type="password" placeholder="密码" prefix-icon="Lock" show-password />
            </el-form-item>
            <el-button type="primary" class="login-btn" @click="handleUserLogin" :loading="loginLoading">
              登录
            </el-button>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="管理员登录" name="admin">
          <el-form :model="adminForm" class="login-form">
            <el-form-item>
              <el-input v-model="adminForm.username" placeholder="管理员账号" prefix-icon="User" />
            </el-form-item>
            <el-form-item>
              <el-input v-model="adminForm.password" type="password" placeholder="密码" prefix-icon="Lock" show-password />
            </el-form-item>
            <el-button type="primary" class="login-btn" @click="handleAdminLogin" :loading="loginLoading">
              管理员登录
            </el-button>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Monitor, ArrowDown, User, HomeFilled, ChatDotRound, Edit, Collection } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => route.path)

const isLoggedIn = ref(false)
const userInfo = ref(null)
const showLoginDialog = ref(false)
const loginType = ref('user')
const loginLoading = ref(false)
const userStats = ref({ emotionCount: 0, chatCount: 0 })

const userForm = ref({ username: '', password: '' })
const adminForm = ref({ username: '', password: '' })

onMounted(() => {
  const token = localStorage.getItem('token')
  const user = localStorage.getItem('user')
  if (token && user) {
    isLoggedIn.value = true
    userInfo.value = JSON.parse(user)
    fetchUserStats()
  }
})

const fetchUserStats = async () => {
  if (!userInfo.value) return
  try {
    const response = await fetch(`http://localhost:3000/api/emotions?user_id=${userInfo.value.id}&pageSize=100`)
    const result = await response.json()
    if (result.success) {
      userStats.value.emotionCount = result.data.total || 0
    }

    const chatResponse = await fetch(`http://localhost:3000/api/conversations?user_id=${userInfo.value.id}`)
    const chatResult = await chatResponse.json()
    if (chatResult.success) {
      userStats.value.chatCount = chatResult.data?.length || 0
    }
  } catch (error) {
    console.error('获取用户统计失败:', error)
  }
}

const handleUserLogin = async () => {
  if (!userForm.value.username || !userForm.value.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  loginLoading.value = true
  try {
    const response = await fetch('http://localhost:3000/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userForm.value)
    })
    const result = await response.json()
    if (result.success) {
      localStorage.setItem('token', result.data.token)
      localStorage.setItem('user', JSON.stringify(result.data.user))
      isLoggedIn.value = true
      userInfo.value = result.data.user
      showLoginDialog.value = false
      ElMessage.success('登录成功')
      fetchUserStats()
    } else {
      ElMessage.error(result.message || '登录失败')
    }
  } catch (error) {
    ElMessage.error('登录失败')
  } finally {
    loginLoading.value = false
  }
}

const handleAdminLogin = async () => {
  if (!adminForm.value.username || !adminForm.value.password) {
    ElMessage.warning('请输入管理员账号和密码')
    return
  }
  loginLoading.value = true
  try {
    const response = await fetch('http://localhost:3000/api/users/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adminForm.value)
    })
    const result = await response.json()
    if (result.success) {
      localStorage.setItem('token', result.data.token)
      localStorage.setItem('user', JSON.stringify(result.data.user))
      localStorage.setItem('isAdmin', 'true')
      ElMessage.success('管理员登录成功')
      router.push('/back/dashboard')
    } else {
      ElMessage.error(result.message || '登录失败')
    }
  } catch (error) {
    ElMessage.error('登录失败')
  } finally {
    loginLoading.value = false
  }
}

const handleUserCommand = (command) => {
  if (command === 'logout') {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('isAdmin')
    isLoggedIn.value = false
    userInfo.value = null
    ElMessage.success('已退出登录')
    router.push('/')
  } else if (command === 'profile') {
    router.push('/profile')
  }
}
</script>

<style lang="scss" scoped>
.front-layout {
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
      font-size: 22px;
      font-weight: bold;
      color: #409eff;
      cursor: pointer;

      .el-icon {
        color: #409eff;
      }
    }
  }

  .header-right {
    display: flex;
    align-items: center;

    .user-link {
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

      .username {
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
  width: 220px;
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

  .sidebar-footer {
    padding: 20px;
    border-top: 1px solid #e8e8e8;
    margin-top: auto;

    .user-stats {
      display: flex;
      justify-content: space-around;

      .stat-item {
        text-align: center;

        .stat-value {
          display: block;
          font-size: 24px;
          font-weight: bold;
          color: #409eff;
        }

        .stat-label {
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }
}

.main-content {
  flex: 1;
  padding: 24px;
  min-width: 0;
}

.login-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 20px;
  }

  :deep(.el-tabs__item) {
    font-size: 16px;
  }
}

.login-form {
  padding: 10px 0;

  .el-input {
    height: 44px;
  }

  .login-btn {
    width: 100%;
    height: 44px;
    font-size: 16px;
    background: linear-gradient(135deg, #409eff 0%, #79bbff 100%);
    border: none;

    &:hover {
      opacity: 0.9;
    }
  }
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
