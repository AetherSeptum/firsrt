<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Lock, MagicStick, User } from '@element-plus/icons-vue'
import { ApiError } from '@/api/request'
import { useUserStore } from '@/store/user'

/**
 * 管理端登录页（A-A01 后台登录）：
 * 账号 = 用户名或手机号，密码登录；失败 5 次锁定 5 分钟（30010）；账号禁用（30011）。
 * 注：按设计文档 04 §5.1，管理端不提供自助注册入口，后台账号由超级管理员在「用户管理」创建。
 */
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const errorMessage = ref('')
const form = reactive({
  account: '',
  password: '',
})

const rules: FormRules = {
  account: [
    { required: true, message: '请输入用户名或手机号', trigger: 'blur' },
    { max: 50, message: '账号长度不能超过 50 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6~20 位', trigger: 'blur' },
  ],
}

const portalUrl = import.meta.env.VITE_PORTAL_URL || '/'
// 开发态提示（生产构建时 import.meta.env.DEV 为 false，不展示）
const isDev = import.meta.env.DEV

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  errorMessage.value = ''
  try {
    await userStore.login({ account: form.account.trim(), password: form.password })
    ElMessage.success('登录成功')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await router.replace(redirect)
  } catch (e) {
    if (e instanceof ApiError) {
      errorMessage.value = e.message
    } else {
      errorMessage.value = '登录失败，请稍后重试'
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-screen">
    <section class="login-hero">
      <div class="hero-inner">
        <div class="login-brand">
          <span class="brand-logo">
            <el-icon :size="26"><MagicStick /></el-icon>
          </span>
          <span>云枢智学</span>
        </div>
        <div class="hero-copy">
          <span class="hero-eyebrow">OPERATION CONSOLE · ADMIN</span>
          <h1>运营后台</h1>
          <p>内容维护、学员管理、数据统计与权限控制，一站管理云枢智学的平台运营。</p>
          <ul class="hero-points">
            <li>学科 / 课程 / 题库 / 面试题库 / 学习路线统一运营</li>
            <li>学员学习与面试数据一体化查看</li>
            <li>角色权限与操作日志全程可追溯</li>
          </ul>
        </div>
        <div class="hero-foot">云枢智学 · 管理后台</div>
      </div>
    </section>

    <section class="login-panel">
      <div class="login-card">
        <h2>欢迎回来</h2>
        <p class="login-sub">请使用管理员账号登录运营后台</p>

        <el-alert
          v-if="errorMessage"
          class="login-alert"
          :title="errorMessage"
          type="error"
          :closable="false"
          show-icon
        />

        <el-form ref="formRef" :model="form" :rules="rules" size="large" @submit.prevent="handleSubmit">
          <el-form-item prop="account">
            <el-input
              v-model="form.account"
              placeholder="用户名或手机号"
              :prefix-icon="User"
              autocomplete="username"
              maxlength="50"
              clearable
            />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="密码"
              :prefix-icon="Lock"
              autocomplete="current-password"
              maxlength="20"
              show-password
              @keyup.enter="handleSubmit"
            />
          </el-form-item>
          <el-button class="login-btn" type="primary" :loading="loading" native-type="submit" @click="handleSubmit">
            登 录
          </el-button>
        </el-form>

        <div v-if="isDev" class="login-dev-hint">
          开发环境内置账号：<code>admin</code> / <code>yszx@123456</code>
        </div>

        <div class="login-foot">
          <a :href="portalUrl">前往学员端</a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.login-screen {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(420px, 0.95fr);
  background: var(--bg);
}

/* ===== 左侧品牌区 ===== */
.login-hero {
  position: relative;
  background:
    radial-gradient(circle at 20% 15%, rgba(255, 255, 255, 0.18), transparent 45%),
    linear-gradient(135deg, #4f46e5 0%, #6d5efc 48%, #7c3aed 100%);
  color: #fff;
  display: flex;
  align-items: center;
  padding: 48px 56px;
  overflow: hidden;
}

.login-hero::after {
  content: '';
  position: absolute;
  right: -140px;
  bottom: -160px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
}

.hero-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 48px;
  width: 100%;
  max-width: 520px;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.brand-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.16);
}

.hero-copy h1 {
  margin: 14px 0 12px;
  font-size: 40px;
  line-height: 1.2;
  font-weight: 800;
}

.hero-copy p {
  margin: 0;
  font-size: 15px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.88);
}

.hero-eyebrow {
  display: inline-block;
  font-size: 11px;
  letter-spacing: 0.18em;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.72);
}

.hero-points {
  margin: 26px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.92);
}

.hero-points li {
  position: relative;
  padding-left: 22px;
}

.hero-points li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 7px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #a5f3e4;
}

.hero-foot {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

/* ===== 右侧登录卡片 ===== */
.login-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 32px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: 36px 34px 28px;
}

.login-card h2 {
  margin: 0 0 6px;
  font-size: 24px;
  color: var(--ink);
}

.login-sub {
  margin: 0 0 24px;
  font-size: 13.5px;
  color: var(--muted);
}

.login-alert {
  margin-bottom: 16px;
}

.login-btn {
  width: 100%;
  margin-top: 4px;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 10px;
}

.login-dev-hint {
  margin-top: 18px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--primary-soft);
  color: var(--primary-ink);
  font-size: 12.5px;
  line-height: 1.7;
}

.login-dev-hint code {
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.75);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.login-foot {
  margin-top: 20px;
  text-align: center;
  font-size: 13px;
}

.login-foot a {
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
}

.login-foot a:hover {
  text-decoration: underline;
}

@media (max-width: 960px) {
  .login-screen {
    grid-template-columns: 1fr;
  }

  .login-hero {
    display: none;
  }

  .login-panel {
    padding: 24px 16px;
  }
}
</style>
