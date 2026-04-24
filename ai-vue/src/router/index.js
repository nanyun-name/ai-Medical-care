import { createRouter, createWebHistory } from 'vue-router'
import FrontLayout from '@/components/front/FrontLayout.vue'
import BackendLayout from '@/components/BackendLayout.vue'

const frontRoutes = [
    {
        path: '/',
        component: FrontLayout,
        children: [
            {
                path: '',
                name: 'Home',
                component: () => import('@/views/front/Home.vue'),
                meta: { title: '首页' }
            },
            {
                path: 'ai-chat',
                name: 'AIChat',
                component: () => import('@/views/front/AIChat.vue'),
                meta: { title: 'AI咨询' }
            },
            {
                path: 'emotion-diary',
                name: 'EmotionDiary',
                component: () => import('@/views/front/EmotionDiary.vue'),
                meta: { title: '情绪日记' }
            },
            {
                path: 'knowledge',
                name: 'Knowledge',
                component: () => import('@/views/front/Knowledge.vue'),
                meta: { title: '知识库' }
            },
            {
                path: 'articles/:id',
                name: 'ArticleDetail',
                component: () => import('@/views/front/ArticleDetail.vue'),
                meta: { title: '文章详情' }
            },
            {
                path: 'knowledge/:id',
                name: 'KnowledgeDetail',
                component: () => import('@/views/front/KnowledgeDetail.vue'),
                meta: { title: '知识详情' }
            }
        ]
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/front/Login.vue'),
        meta: { title: '登录' }
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('@/views/front/Register.vue'),
        meta: { title: '注册' }
    },
]

const backendRoutes = [
    {
        path: '/back',
        component: BackendLayout,
        children: [
            {
                path: 'dashboard',
                name: 'Dashboard',
                component: () => import('@/views/Dashboard.vue'),
                meta: { title: '数据分析' }
            },
            {
                path: 'knowledge',
                name: 'AdminKnowledge',
                component: () => import('@/views/knowledge/Index.vue'),
                meta: { title: '知识文章' }
            },
            {
                path: 'conversations',
                name: 'Conversations',
                component: () => import('@/views/conversations/Index.vue'),
                meta: { title: '咨询管理' }
            },
            {
                path: 'emotions',
                name: 'Emotions',
                component: () => import('@/views/emotions/Index.vue'),
                meta: { title: '情绪日志' }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes: [...frontRoutes, ...backendRoutes]
})

export default router
