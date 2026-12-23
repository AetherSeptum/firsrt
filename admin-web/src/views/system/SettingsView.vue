<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Check, MagicStick, Picture, RefreshLeft, UserFilled } from '@element-plus/icons-vue'
import { ApiError } from '@/api/request'
import { settingsApi, type SiteSettings } from '@/api/settings'
import { fileApi } from '@/api/file'

/**
 * 系统设置（A-T01 ~ A-T03 + A-F01）：
 * 基本信息（平台名称/描述）与品牌图片（Logo/默认头像）配置；图片经 A-F01 上传 MinIO 后回填直链，保存时一并提交。
 */
const loading = ref(false)
const saving = ref(false)
const resetting = ref(false)
const uploading = ref<'' | 'logo' | 'avatar'>('')

const formRef = ref<FormInstance>()
const logoInputRef = ref<HTMLInputElement | null>(null)
const avatarInputRef = ref<HTMLInputElement | null>(null)

const form = reactive({
  siteName: '',
  siteDescription: '',
  logoUrl: '',
  defaultAvatar: '',
})

const rules: FormRules = {
  siteName: [
    { required: true, message: '请输入平台名称', trigger: 'blur' },
    { max: 50, message: '平台名称长度不能超过 50 个字符', trigger: 'blur' },
  ],
  siteDescription: [{ max: 500, message: '平台描述长度不能超过 500 个字符', trigger: 'blur' }],
}

const previewName = computed(() => form.siteName.trim() || '云枢智学')
const previewDesc = computed(() => form.siteDescription.trim() || 'AI 赋能的智能面试训练平台')

function showError(e: unknown, fallback: string) {
  ElMessage.error(e instanceof ApiError ? e.message : fallback)
}

function applySettings(data: SiteSettings) {
  form.siteName = data.siteName || '云枢智学'
  form.siteDescription = data.siteDescription ?? ''
  form.logoUrl = data.logoUrl ?? ''
  form.defaultAvatar = data.defaultAvatar ?? ''
}

async function fetchSettings() {
  loading.value = true
  try {
    applySettings(await settingsApi.get())
  } catch (e) {
    showError(e, '加载系统设置失败')
  } finally {
    loading.value = false
  }
}

async function handleSave() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  saving.value = true
  try {
    const latest = await settingsApi.save({
      siteName: form.siteName.trim(),
      siteDescription: form.siteDescription.trim() || null,
      logoUrl: form.logoUrl || null,
      defaultAvatar: form.defaultAvatar || null,
    })
    applySettings(latest)
    ElMessage.success('系统设置已保存')
  } catch (e) {
    showError(e, '保存失败')
  } finally {
    saving.value = false
  }
}

async function handleReset() {
  try {
    await ElMessageBox.confirm(
      '将恢复为默认设置：平台名称「云枢智学」，平台描述、Logo 与默认头像清空。确定恢复吗？',
      '恢复默认设置',
      { confirmButtonText: '恢复默认', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  resetting.value = true
  try {
    applySettings(await settingsApi.reset())
    ElMessage.success('已恢复默认设置')
  } catch (e) {
    showError(e, '恢复默认设置失败')
  } finally {
    resetting.value = false
  }
}

function selectImage(kind: 'logo' | 'avatar') {
  if (kind === 'logo') {
    logoInputRef.value?.click()
  } else {
    avatarInputRef.value?.click()
  }
}

function clearImage(kind: 'logo' | 'avatar') {
  if (kind === 'logo') {
    form.logoUrl = ''
  } else {
    form.defaultAvatar = ''
  }
  ElMessage.info('已清除图片，保存设置后生效')
}

function validateFile(file: File): string | null {
  const isAllowedType =
    ['image/jpeg', 'image/png'].includes(file.type) || /\.(jpe?g|png)$/i.test(file.name)
  if (!isAllowedType) {
    return '仅支持 JPG / PNG 格式的图片'
  }
  if (file.size > 5 * 1024 * 1024) {
    return '图片大小不能超过 5MB'
  }
  return null
}

async function handleFileChange(event: Event, kind: 'logo' | 'avatar') {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  const invalid = validateFile(file)
  if (invalid) {
    ElMessage.warning(invalid)
    return
  }
  uploading.value = kind
  try {
    const res = await fileApi.uploadImage(file)
    if (kind === 'logo') {
      form.logoUrl = res.url
    } else {
      form.defaultAvatar = res.url
    }
    ElMessage.success('图片上传成功，保存设置后生效')
  } catch (e) {
    showError(e, '图片上传失败')
  } finally {
    uploading.value = ''
  }
}

onMounted(fetchSettings)
</script>

<template>
  <section class="a-page">
    <div class="a-page-head">
      <div>
        <h1>系统设置</h1>
        <p>配置平台名称、描述、Logo 与默认头像；保存后用于后台与学员端的品牌展示。</p>
      </div>
      <div class="a-page-actions">
        <el-button v-permission="'system:setting'" :icon="RefreshLeft" :loading="resetting" @click="handleReset">
          恢复默认
        </el-button>
        <el-button
          v-permission="'system:setting'"
          type="primary"
          :icon="Check"
          :loading="saving"
          @click="handleSave"
        >
          保存设置
        </el-button>
      </div>
    </div>

    <div v-loading="loading" class="settings-grid">
      <div class="a-card settings-card">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <div class="settings-section-title">基本信息</div>
          <el-form-item label="平台名称" prop="siteName">
            <el-input
              v-model="form.siteName"
              maxlength="50"
              show-word-limit
              placeholder="展示在导航栏、页脚与浏览器标题中"
            />
          </el-form-item>
          <el-form-item label="平台描述" prop="siteDescription">
            <el-input
              v-model="form.siteDescription"
              type="textarea"
              :rows="4"
              maxlength="500"
              show-word-limit
              placeholder="选填，用于描述平台定位"
            />
          </el-form-item>

          <div class="settings-section-title" style="margin-top: 8px">品牌图片</div>

          <div class="upload-row">
            <div class="logo-preview">
              <img v-if="form.logoUrl" :src="form.logoUrl" alt="平台 Logo" />
              <div v-else class="image-placeholder">
                <el-icon :size="26"><Picture /></el-icon>
                <span>暂无 Logo</span>
              </div>
            </div>
            <div class="upload-info">
              <b>平台 Logo</b>
              <p>建议 256×256，支持 JPG / PNG，单文件 ≤ 5MB，宽高 ≤ 1024×1024。为空时显示默认品牌标识。</p>
              <div class="upload-actions">
                <el-button
                  size="small"
                  type="primary"
                  plain
                  :loading="uploading === 'logo'"
                  @click="selectImage('logo')"
                >
                  {{ form.logoUrl ? '更换 Logo' : '上传 Logo' }}
                </el-button>
                <el-button size="small" :disabled="!form.logoUrl" @click="clearImage('logo')">清除</el-button>
              </div>
            </div>
          </div>

          <div class="upload-row">
            <div class="avatar-preview-lg">
              <img v-if="form.defaultAvatar" :src="form.defaultAvatar" alt="默认头像" />
              <el-icon v-else :size="30"><UserFilled /></el-icon>
            </div>
            <div class="upload-info">
              <b>默认头像</b>
              <p>学员未设置头像时展示，要求同 Logo：支持 JPG / PNG，单文件 ≤ 5MB，宽高 ≤ 1024×1024。</p>
              <div class="upload-actions">
                <el-button
                  size="small"
                  type="primary"
                  plain
                  :loading="uploading === 'avatar'"
                  @click="selectImage('avatar')"
                >
                  {{ form.defaultAvatar ? '更换头像' : '上传头像' }}
                </el-button>
                <el-button size="small" :disabled="!form.defaultAvatar" @click="clearImage('avatar')">
                  清除
                </el-button>
              </div>
            </div>
          </div>
        </el-form>
      </div>

      <div class="a-card preview-card">
        <div class="settings-section-title" style="margin-top: 0">效果预览</div>
        <div class="brand-preview">
          <div class="brand-preview-head">
            <span class="brand-logo-mini">
              <img v-if="form.logoUrl" :src="form.logoUrl" alt="" />
              <el-icon v-else :size="18"><MagicStick /></el-icon>
            </span>
            <span class="brand-name">{{ previewName }}</span>
          </div>
          <p class="brand-desc">{{ previewDesc }}</p>
          <div class="brand-preview-user">
            <span class="avatar-preview-sm">
              <img v-if="form.defaultAvatar" :src="form.defaultAvatar" alt="" />
              <el-icon v-else :size="16"><UserFilled /></el-icon>
            </span>
            <span class="a-muted">默认头像预览</span>
          </div>
        </div>
        <p class="preview-tip">
          未登录学员访问首页时同样读取此配置；图片上传后需点击「保存设置」才会生效。
        </p>
      </div>
    </div>

    <input
      ref="logoInputRef"
      type="file"
      accept="image/jpeg,image/png"
      style="display: none"
      @change="(e) => handleFileChange(e, 'logo')"
    />
    <input
      ref="avatarInputRef"
      type="file"
      accept="image/jpeg,image/png"
      style="display: none"
      @change="(e) => handleFileChange(e, 'avatar')"
    />
  </section>
</template>

<style scoped>
.settings-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 16px;
  align-items: start;
}

.settings-card {
  padding: 20px 24px 12px;
}

.settings-section-title {
  margin: 8px 0 14px;
  font-size: 14px;
  font-weight: 800;
  color: var(--ink);
}

.upload-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px;
  margin-bottom: 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fafbff;
}

.logo-preview {
  width: 132px;
  height: 64px;
  flex-shrink: 0;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.logo-preview img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: var(--muted);
  font-size: 11.5px;
}

.avatar-preview-lg {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #fff;
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  overflow: hidden;
}

.avatar-preview-lg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-info {
  min-width: 0;
  flex: 1;
}

.upload-info b {
  display: block;
  font-size: 13.5px;
  color: var(--ink);
  margin-bottom: 4px;
}

.upload-info p {
  margin: 0 0 10px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--muted);
}

.upload-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.preview-card {
  padding: 20px;
}

.brand-preview {
  border: 1px solid var(--line);
  border-radius: 14px;
  background: linear-gradient(160deg, #f7f7ff, #ffffff 60%);
  padding: 18px;
}

.brand-preview-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-logo-mini {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.brand-logo-mini img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
}

.brand-name {
  font-size: 16px;
  font-weight: 800;
  color: var(--ink);
  word-break: break-all;
}

.brand-desc {
  margin: 12px 0 16px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ink-2);
  word-break: break-all;
}

.brand-preview-user {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--line);
}

.avatar-preview-sm {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.avatar-preview-sm img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-tip {
  margin: 12px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--muted);
}

@media (max-width: 900px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
}
</style>
