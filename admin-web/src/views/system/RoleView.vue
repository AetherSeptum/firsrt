<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Key, Plus, UserFilled } from '@element-plus/icons-vue'
import { ApiError } from '@/api/request'
import { roleApi, type PermissionGroup, type RoleItem } from '@/api/role'

/**
 * 角色管理（A-L01 ~ A-L05，仅超级管理员）：
 * 角色卡片 + 新增角色 + 删除角色（有用户占用时阻止）+ 权限树授权（9 组 33 项，仅提交叶子，组节点由服务端派生）。
 */
const roles = ref<RoleItem[]>([])
const loading = ref(false)
const allTree = ref<PermissionGroup[]>([])

const createVisible = ref(false)
const creating = ref(false)
const createFormRef = ref<FormInstance>()
const createForm = reactive({
  name: '',
  code: '',
  description: '',
})
const createRules: FormRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { max: 50, message: '角色名称长度不能超过 50 个字符', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { max: 50, message: '角色编码长度不能超过 50 个字符', trigger: 'blur' },
  ],
  description: [{ max: 255, message: '角色描述长度不能超过 255 个字符', trigger: 'blur' }],
}

const permVisible = ref(false)
const permLoading = ref(false)
const permSaving = ref(false)
const permRole = ref<RoleItem | null>(null)
const permTree = ref<PermissionGroup[]>([])
const permIsSuper = computed(() => !!permRole.value?.isSuperAdmin)

const leafNameByCode = computed(() => {
  const map = new Map<string, string>()
  for (const group of allTree.value) {
    for (const leaf of group.permissions) {
      map.set(leaf.code, `${group.name} · ${leaf.name}`)
    }
  }
  return map
})

const totalLeafCount = computed(() =>
  allTree.value.reduce((sum, group) => sum + group.permissions.length, 0),
)

function showError(e: unknown, fallback: string) {
  ElMessage.error(e instanceof ApiError ? e.message : fallback)
}

async function fetchRoles() {
  loading.value = true
  try {
    roles.value = await roleApi.list()
  } catch (e) {
    showError(e, '加载角色列表失败')
  } finally {
    loading.value = false
  }
}

async function loadAllTree() {
  try {
    allTree.value = await roleApi.permissionTree()
  } catch {
    // 权限标签仅用于卡片展示，失败不阻断角色列表
  }
}

function permissionLabel(code: string) {
  return leafNameByCode.value.get(code) ?? code
}

function openCreate() {
  createForm.name = ''
  createForm.code = ''
  createForm.description = ''
  createVisible.value = true
  createFormRef.value?.clearValidate()
}

async function submitCreate() {
  if (!createFormRef.value) return
  const valid = await createFormRef.value.validate().catch(() => false)
  if (!valid) return
  creating.value = true
  try {
    await roleApi.create({
      name: createForm.name.trim(),
      code: createForm.code.trim(),
      description: createForm.description.trim() || undefined,
    })
    ElMessage.success('角色已新增')
    createVisible.value = false
    fetchRoles()
  } catch (e) {
    showError(e, '新增角色失败')
  } finally {
    creating.value = false
  }
}

async function removeRole(role: RoleItem) {
  if (role.isSuperAdmin) return
  try {
    await ElMessageBox.confirm(
      role.userCount > 0
        ? `角色「${role.name}」下仍有 ${role.userCount} 名用户，删除将被拒绝。确定继续吗？`
        : `确定删除角色「${role.name}」吗？`,
      '删除角色',
      { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  try {
    await roleApi.remove(role.id)
    ElMessage.success('角色已删除')
    fetchRoles()
  } catch (e) {
    showError(e, '删除角色失败')
  }
}

async function openPermissions(role: RoleItem) {
  permRole.value = role
  permVisible.value = true
  permLoading.value = true
  permTree.value = []
  try {
    permTree.value = await roleApi.permissionTree(role.id)
  } catch (e) {
    showError(e, '加载权限树失败')
  } finally {
    permLoading.value = false
  }
}

function isGroupChecked(group: PermissionGroup) {
  return group.permissions.length > 0 && group.permissions.every((l) => l.checked)
}

function isGroupIndeterminate(group: PermissionGroup) {
  const checkedCount = group.permissions.filter((l) => l.checked).length
  return checkedCount > 0 && checkedCount < group.permissions.length
}

function toggleGroup(group: PermissionGroup, value: boolean) {
  for (const leaf of group.permissions) {
    leaf.checked = value
  }
}

async function savePermissions() {
  if (!permRole.value || permIsSuper.value) return
  const permissionIds = permTree.value.flatMap((group) =>
    group.permissions.filter((leaf) => leaf.checked).map((leaf) => leaf.id),
  )
  if (permissionIds.length === 0) {
    try {
      await ElMessageBox.confirm(
        '未勾选任何权限，保存后该角色将看不到任何菜单与操作。确定保存吗？',
        '保存权限',
        { confirmButtonText: '保存', cancelButtonText: '取消', type: 'warning' },
      )
    } catch {
      return
    }
  }
  permSaving.value = true
  try {
    await roleApi.savePermissions(permRole.value.id, permissionIds)
    ElMessage.success('角色权限已保存')
    permVisible.value = false
    fetchRoles()
  } catch (e) {
    showError(e, '保存权限失败')
  } finally {
    permSaving.value = false
  }
}

onMounted(() => {
  loadAllTree()
  fetchRoles()
})
</script>

<template>
  <section class="a-page">
    <div class="a-page-head">
      <div>
        <h1>角色管理</h1>
        <p>维护后台角色及其功能权限；内置的超级管理员角色拥有全部权限且不可删除、不可编辑。</p>
      </div>
      <div class="a-page-actions">
        <el-button type="primary" :icon="Plus" @click="openCreate">新增角色</el-button>
      </div>
    </div>

    <div v-loading="loading">
      <div v-if="roles.length" class="a-role-grid">
        <div v-for="role in roles" :key="role.id" class="a-card a-role-card">
          <div class="a-role-head">
            <span class="a-role-icon" :class="{ super: role.isSuperAdmin }">
              <el-icon :size="20">
                <Key v-if="role.isSuperAdmin" />
                <UserFilled v-else />
              </el-icon>
            </span>
            <div style="min-width: 0">
              <h3>{{ role.name }}</h3>
              <small>编码：{{ role.code }}</small>
            </div>
            <el-tag v-if="role.isSuperAdmin" type="primary" effect="light" round style="margin-left: auto">
              内置角色
            </el-tag>
          </div>

          <p class="a-role-desc">{{ role.description || '暂无角色说明' }}</p>

          <div class="a-role-tags">
            <template v-if="role.isSuperAdmin">
              <el-tag type="primary" effect="plain" round>全部权限（{{ role.permissions.length }} 项）</el-tag>
            </template>
            <template v-else>
              <el-tag
                v-for="code in role.permissions.slice(0, 6)"
                :key="code"
                type="info"
                effect="plain"
                round
              >
                {{ permissionLabel(code) }}
              </el-tag>
              <el-tag v-if="role.permissions.length > 6" type="info" effect="plain" round>
                +{{ role.permissions.length - 6 }}
              </el-tag>
              <span v-if="role.permissions.length === 0" class="a-muted small">暂无权限</span>
            </template>
          </div>

          <div class="a-role-foot">
            <span class="a-cell-sub" style="margin: 0">
              {{ role.userCount }} 名用户 ·
              {{ role.isSuperAdmin ? '全部' : role.permissions.length }} / {{ totalLeafCount }} 项权限
            </span>
            <div>
              <el-button
                size="small"
                :disabled="role.isSuperAdmin"
                @click="openPermissions(role)"
              >
                编辑权限
              </el-button>
              <el-button
                size="small"
                type="danger"
                plain
                :disabled="role.isSuperAdmin"
                @click="removeRole(role)"
              >
                删除
              </el-button>
            </div>
          </div>
        </div>
      </div>
      <div v-else-if="!loading" class="a-card a-empty">暂无角色</div>
    </div>

    <!-- 新增角色 -->
    <el-dialog v-model="createVisible" title="新增角色" width="500px" destroy-on-close>
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="88px">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="createForm.name" maxlength="50" placeholder="如：内容运营" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="createForm.code" maxlength="50" placeholder="唯一编码，如 content_operator" />
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input
            v-model="createForm.description"
            type="textarea"
            :rows="3"
            maxlength="255"
            show-word-limit
            placeholder="选填，说明该角色职责范围"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="creating" @click="submitCreate">保存</el-button>
      </template>
    </el-dialog>

    <!-- 编辑权限 -->
    <el-dialog
      v-model="permVisible"
      :title="`编辑权限${permRole ? ' · ' + permRole.name : ''}`"
      width="720px"
      destroy-on-close
    >
      <div v-loading="permLoading" class="perm-body">
        <el-alert
          v-if="permIsSuper"
          title="超级管理员默认拥有全部权限，不可编辑。"
          type="info"
          :closable="false"
          show-icon
          style="margin-bottom: 12px"
        />
        <template v-if="permTree.length">
          <div v-for="group in permTree" :key="group.id" class="a-perm-group">
            <div class="a-perm-group-head">
              <el-checkbox
                :model-value="isGroupChecked(group)"
                :indeterminate="isGroupIndeterminate(group)"
                :disabled="permIsSuper"
                @change="(val: string | number | boolean) => toggleGroup(group, Boolean(val))"
              >
                {{ group.name }}
              </el-checkbox>
              <span class="a-cell-sub" style="margin: 0 0 0 auto">
                {{ group.permissions.filter((l) => l.checked).length }} / {{ group.permissions.length }}
              </span>
            </div>
            <div class="a-perm-leaves">
              <el-checkbox
                v-for="leaf in group.permissions"
                :key="leaf.id"
                v-model="leaf.checked"
                :disabled="permIsSuper"
              >
                {{ leaf.name }}
              </el-checkbox>
            </div>
          </div>
        </template>
        <div v-else-if="!permLoading" class="a-empty">暂无权限数据</div>
      </div>
      <template #footer>
        <el-button @click="permVisible = false">{{ permIsSuper ? '关闭' : '取消' }}</el-button>
        <el-button v-if="!permIsSuper" type="primary" :loading="permSaving" @click="savePermissions">
          保存权限
        </el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.perm-body {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 4px;
}

.small {
  font-size: 12px;
}
</style>
