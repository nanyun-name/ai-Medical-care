<template>
    <div class="navbar">
        <div class="flex-box">
            <el-button type="">
                <el-icon @click="handleCollapse">
                    <Expand/>
                </el-icon>
            </el-button>
            <p class="page-title">导航栏</p>
        </div>
        <div class="flex-box">
            <el-dropdown @command="handleCommand">
                <span class="el-dropdown-link">
                    <el-icon><User /></el-icon>
                    <span>管理员</span>
                    <el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </span>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </div>
</template>

<script setup>
import { User, ArrowDown, Expand } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const handleCommand = (command) => {
    if (command === 'logout') {
        router.push('/')
    }
}
</script>



<style>

    .navbar{
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 15px;
        background: white;
        box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
        border-bottom: 1px solid #e5e7eb;
        .flex-box{
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .page-title{
            margin-left: 20px;
            font-size: 26px;
            font-weight: bold;
            color: #1f2937;
        }
    }
    
    .el-dropdown-link {
        display: flex;
        align-items: center;
        cursor: pointer;
        color: #409eff;
        
        &:hover {
            color: #66b1ff;
        }
    }
    
</style>