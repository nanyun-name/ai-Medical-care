<template>
    <el-aside width="264px">
        <el-menu :default-active="activeMenu" router class="menu-style">
            <div class="brand">
                <el-image style="width: 50px; height: 50px; margin-right: 10px;" :src="iconUrl" alt="logo" />
                <div class="info-card">
                    <h2 class="brand-title">心理健康AI助手</h2>
                    <p class="brand-subtitle">管理后台</p>
                </div>
            </div>
            <el-menu-item index="/back/dashboard">
                <el-icon><DataAnalysis /></el-icon>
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
    </el-aside>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { DataAnalysis, Document, ChatDotRound, Edit } from '@element-plus/icons-vue'

const route = useRoute()

const iconUrl = new URL('@/assets/logo.png', import.meta.url).href

const activeMenu = computed(() => {
    return route.path
})
</script>

<style lang="scss" scoped>
.menu-style {
    height: 100%;

    .brand {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 10px;
        background-color: #fff;
        border-bottom: 1px solid #e5e7eb;

        .info-card {
            .brand-title {
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 5px;
                color: #1f2937;
            }

            .brand-subtitle {
                font-size: 14px;
                color: #6b7280;
            }
        }
    }
}
</style>
