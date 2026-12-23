<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Download, Refresh, Search } from '@element-plus/icons-vue'
import { ApiError } from '@/api/request'
import { logApi, type OperationLogItem, type OperationLogParams } from '@/api/log'
import { parseDownloadFilename, saveBlob } from '@/utils/download'

/**
 * 操作日志（A-G01 ~ A-G04）：
 * 列表筛选（关键词/操作类型 7 组标签/日期范围）+ 分页 + 详情 + 导出 CSV（带 BOM）+ 清空（物理删除并留痕一条）。
 */
const TYPE_OPTIONS = [
  { label: '登录', value: '登录' },
  { label: '新增/创建/上传', value: '新增|创建|上传' },
  { label: '修改/更新/编辑', value: '修改|更新|编辑' },
  { label: '删除', value: '删除' },
  { label: '禁用/启用', value: '禁用|启用' },
  { label: '其他（登出/导出等）', value: '其他' },
]

const filters = reactive({
  keyword: '',
  operationType: '',
})
const dateRange = ref<[string, string] | null>(null)

const list = ref<OperationLogItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const exporting = ref(false)
const clearing = ref(false)

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<OperationLogItem | null>(null)

function showError(e: unknown, fallback: string) {
  ElMessage.error(e instanceof ApiError ? e.message : fallback)
}

function buildFilterParams(): Omit<OperationLogParams, 'page' | 'pageSize'> {
  const kw = filters.keyword.trim()
  return {
    keyword: kw || undefined,
    operationType: filters.operationType || undefined,
    startDate: dateRange.value?.[0] || undefined,
    endDate: dateRange.value?.[1] || undefined,
  }
}

async function fetchList() {
  loading.value = true
  try {
    const data = await logApi.list({ ...buildFilterParams(), page: page.value, pageSize: pageSize.value })
    list.value = data.list
    total.value = data.total
  } catch (e) {
    showError(e, '加载操作日志失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  fetchList()
}

function resetFilters() {
  filters.keyword = ''
  filters.operationType = ''
  dateRange.value = null
  handleSearch()
}

function handleSizeChange() {
  page.value = 1
  fetchList()
}

async function openDetail(row: OperationLogItem) {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  try {
    detail.value = await logApi.detail(row.id)
  } catch (e) {
    showError(e, '加载日志详情失败')
  } finally {
    detailLoading.value = false
  }
}

async function handleExport() {
  exporting.value = true
  try {
    const resp = await logApi.exportCsv(buildFilterParams())
    const filename = parseDownloadFilename(
      resp.headers?.['content-disposition'] as string | undefined,
      '操作日志.csv',
    )
    saveBlob(resp.data, filename)
    ElMessage.success('导出成功')
  } catch (e) {
    showError(e, '导出失败')
  } finally {
    exporting.value = false
  }
}

async function handleClear() {
  try {
    await ElMessageBox.confirm(
      '清空后将物理删除全部操作日志且不可恢复；清空动作本身会保留一条留痕记录。确定清空吗？',
      '清空操作日志',
      { confirmButtonText: '清空日志', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  clearing.value = true
  try {
    await logApi.clear()
    ElMessage.success('操作日志已清空')
    page.value = 1
    fetchList()
  } catch (e) {
    showError(e, '清空失败')
  } finally {
    clearing.value = false
  }
}

function actionTagType(action: string) {
  switch (action) {
    case '删除':
      return 'danger'
    case '禁用启用':
      return 'warning'
    case '登录':
      return 'success'
    case '导出':
      return 'primary'
    case '新增':
      return 'success'
    default:
      return 'info'
  }
}

onMounted(fetchList)
</script>

<template>
  <section class="a-page">
    <div class="a-page-head">
      <div>
        <h1>操作日志</h1>
        <p>记录后台用户的关键操作行为（全部写操作 + 登录/登出 + 导出），便于追溯与审计。</p>
      </div>
      <div class="a-page-actions">
        <el-button type="primary" :icon="Download" :loading="exporting" @click="handleExport">
          导出 CSV
        </el-button>
        <el-button type="danger" plain :icon="Delete" :loading="clearing" @click="handleClear">
          清空日志
        </el-button>
      </div>
    </div>

    <div class="a-card a-filter">
      <el-input
        v-model="filters.keyword"
        placeholder="搜索操作人、操作类型或对象，回车确认"
        :prefix-icon="Search"
        clearable
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      />
      <el-select
        v-model="filters.operationType"
        placeholder="全部操作类型"
        clearable
        style="width: 200px"
        @change="handleSearch"
      >
        <el-option v-for="opt in TYPE_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        value-format="YYYY-MM-DD"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        style="width: 260px"
        @change="handleSearch"
      />
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button :icon="Refresh" @click="resetFilters">重置</el-button>
      <span class="a-filter-count">共 <b>{{ total }}</b> 条日志</span>
    </div>

    <div class="a-card a-table-card">
      <el-table v-loading="loading" :data="list" row-key="id" empty-text="暂无符合条件的日志">
        <el-table-column label="操作时间" width="170">
          <template #default="{ row }">
            <span class="a-nowrap">{{ row.createdAt || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作人" min-width="150">
          <template #default="{ row }">
            <div class="a-user-cell">
              <span class="a-avatar-initial" style="width: 28px; height: 28px; font-size: 12px">
                {{ row.username?.charAt(0)?.toUpperCase() || 'A' }}
              </span>
              <div class="a-cell-main">{{ row.username }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作类型" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="actionTagType(row.action)" effect="light" round>{{ row.action }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="对象类型" width="110">
          <template #default="{ row }">
            <el-tag type="info" effect="plain" round>{{ row.targetType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="对象名称" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ row.targetName }}</template>
        </el-table-column>
        <el-table-column label="IP" min-width="130">
          <template #default="{ row }">
            <span class="a-nowrap a-muted">{{ row.ip || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="84" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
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

    <el-dialog v-model="detailVisible" title="操作日志详情" width="560px" destroy-on-close>
      <div v-loading="detailLoading" class="a-dialog-body">
        <template v-if="detail">
          <div class="a-detail-grid">
            <div class="a-detail-item">
              <div class="a-detail-label">日志 ID</div>
              <div class="a-detail-value">{{ detail.id }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">操作人</div>
              <div class="a-detail-value">{{ detail.username }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">操作类型</div>
              <div class="a-detail-value">
                <el-tag :type="actionTagType(detail.action)" size="small" effect="light" round>
                  {{ detail.action }}
                </el-tag>
              </div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">对象类型</div>
              <div class="a-detail-value">{{ detail.targetType }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">对象名称</div>
              <div class="a-detail-value">{{ detail.targetName }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">IP 地址</div>
              <div class="a-detail-value">{{ detail.ip || '—' }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">操作时间</div>
              <div class="a-detail-value">{{ detail.createdAt || '—' }}</div>
            </div>
          </div>
        </template>
        <div v-else-if="!detailLoading" class="a-empty">暂无日志信息</div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </section>
</template>
