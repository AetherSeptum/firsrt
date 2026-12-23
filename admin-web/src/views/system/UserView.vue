<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Refresh, Search } from '@element-plus/icons-vue'
import { ApiError } from '@/api/request'
import { userApi, type RoleOption, type UserDetail, type UserListItem } from '@/api/user'
import { useUserStore } from '@/store/user'

/**
 * 用户管理（A-M01 ~ A-M09）：
 * 后台用户列表筛选 + 新增/编辑/启用禁用/批量操作/删除/重置密码（回显默认密码一次）+ 详情与最近操作。
 */
const userStore = useUserStore()
const currentUserId = computed(() => userStore.profile?.id ?? null)

const filters = reactive({
  keyword: '',
  roleId: '' as '' | number,
  status: '' as '' | '0' | '1',
})

const tableRef = ref()
const list = ref<UserListItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const selectedRows = ref<UserListItem[]>([])
const selectedIds = computed(() => selectedRows.value.map((row) => row.id))
const roleOptions = ref<RoleOption[]>([])

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<UserDetail | null>(null)

const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const editingId = ref<number | null>(null)
const editingBuiltin = ref(false)
const saving = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  username: '',
  mobile: '',
  email: '',
  roleId: undefined as number | undefined,
  password: '',
  newPassword: '',
  status: 1,
})

const formRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { max: 50, message: '用户名长度不能超过 50 个字符', trigger: 'blur' },
  ],
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' },
  ],
  email: [{ type: 'email', message: '邮箱格式不正确', trigger: 'blur' }],
  roleId: [
    {
      validator: (_rule, value, callback) => {
        if (editingBuiltin.value) {
          callback()
          return
        }
        if (value == null || value === '') {
          callback(new Error('请选择角色'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
  password: [
    {
      validator: (_rule, value, callback) => {
        if (formMode.value !== 'create') {
          callback()
          return
        }
        if (!value) {
          callback(new Error('请输入密码'))
        } else if (String(value).length < 6 || String(value).length > 20) {
          callback(new Error('密码长度为 6~20 位'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  newPassword: [
    {
      validator: (_rule, value, callback) => {
        if (formMode.value !== 'edit' || !value) {
          callback()
          return
        }
        if (String(value).length < 6 || String(value).length > 20) {
          callback(new Error('密码长度为 6~20 位'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

function showError(e: unknown, fallback: string) {
  ElMessage.error(e instanceof ApiError ? e.message : fallback)
}

function buildFilterParams(): { keyword?: string; roleId?: number; status?: number } {
  const kw = filters.keyword.trim()
  return {
    keyword: kw || undefined,
    roleId: filters.roleId === '' ? undefined : Number(filters.roleId),
    status: filters.status === '' ? undefined : Number(filters.status),
  }
}

async function loadRoleOptions() {
  try {
    roleOptions.value = await userApi.roleOptions()
  } catch (e) {
    showError(e, '加载角色选项失败')
  }
}

async function fetchList() {
  loading.value = true
  try {
    const data = await userApi.list({
      ...buildFilterParams(),
      page: page.value,
      pageSize: pageSize.value,
    })
    list.value = data.list
    total.value = data.total
  } catch (e) {
    showError(e, '加载用户列表失败')
  } finally {
    loading.value = false
  }
}

function clearSelection() {
  tableRef.value?.clearSelection?.()
  selectedRows.value = []
}

function handleSearch() {
  page.value = 1
  clearSelection()
  fetchList()
}

function resetFilters() {
  filters.keyword = ''
  filters.roleId = ''
  filters.status = ''
  handleSearch()
}

function handleSizeChange() {
  page.value = 1
  clearSelection()
  fetchList()
}

function handleSelectionChange(rows: UserListItem[]) {
  selectedRows.value = rows
}

function isSelf(row: UserListItem) {
  return currentUserId.value != null && row.id === currentUserId.value
}

function canToggleStatus(row: UserListItem) {
  return !isSelf(row) && row.isBuiltin !== 1
}

function canDelete(row: UserListItem) {
  return !isSelf(row) && row.isBuiltin !== 1
}

function openCreate() {
  formMode.value = 'create'
  editingId.value = null
  editingBuiltin.value = false
  form.username = ''
  form.mobile = ''
  form.email = ''
  form.roleId = undefined
  form.password = ''
  form.newPassword = ''
  form.status = 1
  formVisible.value = true
  formRef.value?.clearValidate()
}

function openEdit(row: UserListItem) {
  formMode.value = 'edit'
  editingId.value = row.id
  editingBuiltin.value = row.isBuiltin === 1
  form.username = row.username
  form.mobile = row.mobile ?? ''
  form.email = row.email ?? ''
  form.roleId = row.roleId
  form.password = ''
  form.newPassword = ''
  form.status = row.status
  formVisible.value = true
  formRef.value?.clearValidate()
}

async function submitForm() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  saving.value = true
  try {
    if (formMode.value === 'create') {
      await userApi.create({
        username: form.username.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim() || undefined,
        roleId: form.roleId as number,
        password: form.password,
        status: form.status,
      })
      ElMessage.success('后台用户已新增')
    } else {
      await userApi.update(editingId.value as number, {
        username: form.username.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim() || undefined,
        roleId: form.roleId as number,
        newPassword: form.newPassword ? form.newPassword : undefined,
        status: form.status,
      })
      ElMessage.success('用户信息已更新')
    }
    formVisible.value = false
    fetchList()
  } catch (e) {
    showError(e, formMode.value === 'create' ? '新增失败' : '保存失败')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(row: UserListItem) {
  const next = row.status === 1 ? 0 : 1
  try {
    if (next === 0) {
      await ElMessageBox.confirm(
        `禁用后「${row.username}」将无法登录运营后台，确定禁用吗？`,
        '禁用用户',
        { confirmButtonText: '禁用', cancelButtonText: '取消', type: 'warning' },
      )
    } else {
      await ElMessageBox.confirm(`确定启用用户「${row.username}」吗？`, '启用用户', {
        confirmButtonText: '启用',
        cancelButtonText: '取消',
        type: 'info',
      })
    }
  } catch {
    return
  }
  try {
    await userApi.batchStatus([row.id], next)
    ElMessage.success(next === 0 ? '已禁用用户' : '已启用用户')
    fetchList()
  } catch (e) {
    showError(e, '操作失败')
  }
}

async function removeUser(row: UserListItem) {
  try {
    await ElMessageBox.confirm(`确定删除后台用户「${row.username}」吗？`, '删除用户', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    return
  }
  try {
    await userApi.remove(row.id)
    ElMessage.success('用户已删除')
    clearSelection()
    fetchList()
  } catch (e) {
    showError(e, '删除失败')
  }
}

async function batchStatus(status: number) {
  if (!selectedIds.value.length) return
  const label = status === 0 ? '禁用' : '启用'
  try {
    await ElMessageBox.confirm(`确定批量${label}选中的 ${selectedIds.value.length} 个用户吗？`, `批量${label}`, {
      confirmButtonText: label,
      cancelButtonText: '取消',
      type: status === 0 ? 'warning' : 'info',
    })
  } catch {
    return
  }
  try {
    await userApi.batchStatus(selectedIds.value, status)
    ElMessage.success(`已批量${label} ${selectedIds.value.length} 个用户`)
    clearSelection()
    fetchList()
  } catch (e) {
    showError(e, '操作失败')
  }
}

async function batchRemove() {
  if (!selectedIds.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedIds.value.length} 个用户吗？该操作不可撤销。`,
      '批量删除用户',
      { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  try {
    await userApi.batchRemove(selectedIds.value)
    ElMessage.success('已批量删除用户')
    clearSelection()
    fetchList()
  } catch (e) {
    showError(e, '删除失败')
  }
}

async function resetPassword(row: UserListItem) {
  try {
    await ElMessageBox.confirm(
      `确定将「${row.username}」的登录密码重置为默认密码吗？重置后原密码立即失效。`,
      '重置密码',
      { confirmButtonText: '重置密码', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  try {
    const res = await userApi.resetPassword(row.id)
    ElMessageBox.alert(
      `默认密码为：${res.defaultPassword}。该密码仅展示一次，请及时告知该用户并提醒其修改。`,
      '密码已重置',
      { confirmButtonText: '我知道了', type: 'success' },
    )
  } catch (e) {
    showError(e, '重置密码失败')
  }
}

async function openDetail(row: UserListItem) {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  try {
    detail.value = await userApi.detail(row.id)
  } catch (e) {
    showError(e, '加载用户详情失败')
  } finally {
    detailLoading.value = false
  }
}

function statusText(status: number) {
  return status === 1 ? '已启用' : '已禁用'
}

onMounted(() => {
  loadRoleOptions()
  fetchList()
})
</script>

<template>
  <section class="a-page">
    <div class="a-page-head">
      <div>
        <h1>用户管理</h1>
        <p>管理可登录运营后台的账号及其所属角色，支持新增/编辑、重置密码、启用/禁用与删除。</p>
      </div>
      <div class="a-page-actions">
        <el-button v-permission="'user:add'" type="primary" @click="openCreate">新增用户</el-button>
      </div>
    </div>

    <div class="a-card a-filter">
      <el-input
        v-model="filters.keyword"
        placeholder="搜索用户名或手机号，回车确认"
        :prefix-icon="Search"
        clearable
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      />
      <el-select v-model="filters.roleId" placeholder="全部角色" clearable @change="handleSearch">
        <el-option v-for="r in roleOptions" :key="r.id" :label="r.name" :value="r.id" />
      </el-select>
      <el-select v-model="filters.status" placeholder="全部状态" clearable @change="handleSearch">
        <el-option label="已启用" value="1" />
        <el-option label="已禁用" value="0" />
      </el-select>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button :icon="Refresh" @click="resetFilters">重置</el-button>
      <span class="a-filter-count">共 <b>{{ total }}</b> 个后台用户</span>
    </div>

    <div class="a-card a-table-card">
      <div v-if="selectedRows.length" class="a-batch-bar">
        <span>已选择 <b>{{ selectedRows.length }}</b> 个用户</span>
        <el-button v-permission="'user:edit'" size="small" @click="batchStatus(1)">批量启用</el-button>
        <el-button v-permission="'user:edit'" size="small" @click="batchStatus(0)">批量禁用</el-button>
        <el-button v-permission="'user:disable'" size="small" type="danger" plain @click="batchRemove">
          批量删除
        </el-button>
        <el-button class="a-batch-spacer" size="small" link @click="clearSelection">清空选择</el-button>
      </div>

      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="list"
        row-key="id"
        empty-text="暂无符合条件的后台用户"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" :reserve-selection="true" />
        <el-table-column label="用户" min-width="190">
          <template #default="{ row }">
            <div class="a-user-cell">
              <span class="a-avatar-initial">{{ row.username?.charAt(0)?.toUpperCase() || 'U' }}</span>
              <div style="min-width: 0">
                <div class="a-cell-main">
                  {{ row.username }}
                  <el-tag v-if="row.isBuiltin === 1" size="small" type="warning" effect="plain" round>
                    内置
                  </el-tag>
                </div>
                <span class="a-cell-sub">{{ row.email || '未填写邮箱' }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="手机号" min-width="130">
          <template #default="{ row }">{{ row.mobile || '—' }}</template>
        </el-table-column>
        <el-table-column label="角色" min-width="130">
          <template #default="{ row }">
            <el-tag
              :type="row.roleCode === 'super_admin' ? 'danger' : 'primary'"
              effect="plain"
              round
            >
              {{ row.roleName || '未分配' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="96" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light" round>
              {{ statusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="最近登录" min-width="160">
          <template #default="{ row }">
            <span class="a-nowrap" :class="{ 'a-muted': !row.lastLoginAt }">
              {{ row.lastLoginAt || '—' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="330" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button v-permission="'user:edit'" link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button v-permission="'user:edit'" link type="primary" @click="resetPassword(row)">
              重置密码
            </el-button>
            <el-button
              v-permission="'user:edit'"
              link
              :type="row.status === 1 ? 'warning' : 'success'"
              :disabled="!canToggleStatus(row)"
              @click="toggleStatus(row)"
            >
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button
              v-permission="'user:disable'"
              link
              type="danger"
              :disabled="!canDelete(row)"
              @click="removeUser(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="a-pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          background
          @current-change="fetchList"
          @size-change="handleSizeChange"
        />
      </div>
    </div>

    <!-- 新增 / 编辑用户 -->
    <el-dialog
      v-model="formVisible"
      :title="formMode === 'create' ? '新增用户' : '编辑用户'"
      width="560px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="88px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" maxlength="50" placeholder="登录账号（唯一）" />
        </el-form-item>
        <el-form-item label="手机号" prop="mobile">
          <el-input v-model="form.mobile" maxlength="11" placeholder="11 位手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" maxlength="100" placeholder="选填" />
        </el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-input v-if="editingBuiltin" model-value="超级管理员（内置角色不可修改）" disabled />
          <el-select v-else v-model="form.roleId" placeholder="请选择角色" style="width: 100%">
            <el-option v-for="r in roleOptions" :key="r.id" :label="r.name" :value="r.id" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="formMode === 'create'" label="登录密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            maxlength="20"
            placeholder="6~20 位"
          />
        </el-form-item>
        <el-form-item v-else label="新密码" prop="newPassword">
          <el-input
            v-model="form.newPassword"
            type="password"
            show-password
            maxlength="20"
            placeholder="留空表示不修改密码；填写为 6~20 位"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0" :disabled="editingId === currentUserId">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>

    <!-- 用户详情 -->
    <el-dialog v-model="detailVisible" title="用户详情" width="640px" destroy-on-close>
      <div v-loading="detailLoading" class="a-dialog-body">
        <template v-if="detail">
          <div class="detail-head">
            <span class="a-avatar-initial lg">
              <img v-if="detail.avatarUrl" :src="detail.avatarUrl" alt="" />
              <template v-else>{{ detail.username?.charAt(0)?.toUpperCase() || 'U' }}</template>
            </span>
            <div>
              <h3>
                {{ detail.username }}
                <el-tag v-if="detail.isBuiltin === 1" size="small" type="warning" effect="plain" round>
                  内置账号
                </el-tag>
              </h3>
              <div class="detail-tags">
                <el-tag :type="detail.status === 1 ? 'success' : 'info'" size="small" round>
                  {{ statusText(detail.status) }}
                </el-tag>
                <el-tag type="primary" size="small" effect="plain" round>{{ detail.roleName || '未分配' }}</el-tag>
              </div>
            </div>
          </div>

          <div class="a-detail-grid" style="margin-top: 16px">
            <div class="a-detail-item">
              <div class="a-detail-label">手机号</div>
              <div class="a-detail-value">{{ detail.mobile || '—' }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">邮箱</div>
              <div class="a-detail-value">{{ detail.email || '—' }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">创建时间</div>
              <div class="a-detail-value">{{ detail.createdAt || '—' }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">最后登录</div>
              <div class="a-detail-value">{{ detail.lastLoginAt || '—' }}</div>
            </div>
          </div>

          <div class="a-section-title">
            <span>最近操作（该管理员执行过的最近 10 条）</span>
          </div>
          <el-table :data="detail.recentOperations" size="small" empty-text="暂无操作记录">
            <el-table-column label="时间" min-width="160">
              <template #default="{ row }">{{ row.createdAt }}</template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="{ row }">{{ row.action }}</template>
            </el-table-column>
            <el-table-column label="对象类型" width="110">
              <template #default="{ row }">{{ row.targetType }}</template>
            </el-table-column>
            <el-table-column label="对象" min-width="140">
              <template #default="{ row }">{{ row.targetName }}</template>
            </el-table-column>
          </el-table>
        </template>
        <div v-else-if="!detailLoading" class="a-empty">暂无用户信息</div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.detail-head {
  display: flex;
  align-items: center;
  gap: 14px;
}

.detail-head h3 {
  margin: 0 0 6px;
  font-size: 18px;
  color: var(--ink);
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
</style>
