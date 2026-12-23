<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Refresh, Search } from '@element-plus/icons-vue'
import { ApiError } from '@/api/request'
import {
  studentApi,
  type StudentDetail,
  type StudentInterview,
  type StudentListItem,
  type StudentListParams,
} from '@/api/student'
import { parseDownloadFilename, saveBlob } from '@/utils/download'

/**
 * 学员管理（A-U01 ~ A-U08）：
 * 列表筛选 + 分页 + 批量启用/禁用/删除 + 学员详情（学习统计 + 面试记录分页）+ 导出 Excel。
 */
const filters = reactive({
  keyword: '',
  status: '' as '' | '0' | '1',
})

const tableRef = ref()
const list = ref<StudentListItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const exporting = ref(false)
const selectedRows = ref<StudentListItem[]>([])
const selectedIds = computed(() => selectedRows.value.map((row) => row.id))

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<StudentDetail | null>(null)
const interviews = ref<StudentInterview[]>([])
const interviewTotal = ref(0)
const interviewPage = ref(1)
const INTERVIEW_PAGE_SIZE = 5
const currentStudentId = ref<number | null>(null)

function showError(e: unknown, fallback: string) {
  ElMessage.error(e instanceof ApiError ? e.message : fallback)
}

function buildFilterParams(): { keyword?: string; status?: number } {
  const kw = filters.keyword.trim()
  return {
    keyword: kw || undefined,
    status: filters.status === '' ? undefined : Number(filters.status),
  }
}

async function fetchList() {
  loading.value = true
  try {
    const params: StudentListParams = { ...buildFilterParams(), page: page.value, pageSize: pageSize.value }
    const data = await studentApi.list(params)
    list.value = data.list
    total.value = data.total
  } catch (e) {
    showError(e, '加载学员列表失败')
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
  filters.status = ''
  handleSearch()
}

function handleSizeChange() {
  page.value = 1
  clearSelection()
  fetchList()
}

function handleSelectionChange(rows: StudentListItem[]) {
  selectedRows.value = rows
}

async function toggleStatus(row: StudentListItem) {
  const next = row.status === 1 ? 0 : 1
  try {
    if (next === 0) {
      await ElMessageBox.confirm(
        `禁用后「${row.nickname}」将无法登录学员端，学习数据会保留。确定禁用吗？`,
        '禁用学员',
        { confirmButtonText: '禁用', cancelButtonText: '取消', type: 'warning' },
      )
    } else {
      await ElMessageBox.confirm(`确定启用学员「${row.nickname}」吗？`, '启用学员', {
        confirmButtonText: '启用',
        cancelButtonText: '取消',
        type: 'info',
      })
    }
  } catch {
    return
  }
  try {
    await studentApi.updateStatus(row.id, next)
    ElMessage.success(next === 0 ? '已禁用学员' : '已启用学员')
    fetchList()
  } catch (e) {
    showError(e, '操作失败')
  }
}

async function removeStudent(row: StudentListItem) {
  try {
    await ElMessageBox.confirm(
      `确定删除学员「${row.nickname}」吗？删除后其练习与面试明细数据将保留但不再展示。`,
      '删除学员',
      { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  try {
    await studentApi.remove(row.id)
    ElMessage.success('学员已删除')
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
    await ElMessageBox.confirm(
      status === 0
        ? `确定禁用选中的 ${selectedIds.value.length} 名学员吗？`
        : `确定启用选中的 ${selectedIds.value.length} 名学员吗？`,
      `批量${label}学员`,
      { confirmButtonText: label, cancelButtonText: '取消', type: status === 0 ? 'warning' : 'info' },
    )
  } catch {
    return
  }
  try {
    await studentApi.batchStatus(selectedIds.value, status)
    ElMessage.success(`已批量${label} ${selectedIds.value.length} 名学员`)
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
      `确定删除选中的 ${selectedIds.value.length} 名学员吗？该操作不可撤销。`,
      '批量删除学员',
      { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  try {
    await studentApi.batchRemove(selectedIds.value)
    ElMessage.success('已批量删除学员')
    clearSelection()
    fetchList()
  } catch (e) {
    showError(e, '删除失败')
  }
}

async function fetchInterviews() {
  if (currentStudentId.value == null) return
  try {
    const data = await studentApi.interviews(currentStudentId.value, {
      page: interviewPage.value,
      pageSize: INTERVIEW_PAGE_SIZE,
    })
    interviews.value = data.list
    interviewTotal.value = data.total
  } catch (e) {
    showError(e, '加载面试记录失败')
  }
}

async function openDetail(row: StudentListItem) {
  currentStudentId.value = row.id
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  interviews.value = []
  interviewTotal.value = 0
  interviewPage.value = 1
  try {
    const [d, iv] = await Promise.all([
      studentApi.detail(row.id),
      studentApi.interviews(row.id, { page: 1, pageSize: INTERVIEW_PAGE_SIZE }),
    ])
    detail.value = d
    interviews.value = iv.list
    interviewTotal.value = iv.total
  } catch (e) {
    showError(e, '加载学员详情失败')
  } finally {
    detailLoading.value = false
  }
}

async function handleExport() {
  exporting.value = true
  try {
    const resp = await studentApi.exportExcel(buildFilterParams())
    const filename = parseDownloadFilename(
      resp.headers?.['content-disposition'] as string | undefined,
      '学员列表.xlsx',
    )
    saveBlob(resp.data, filename)
    ElMessage.success('导出成功')
  } catch (e) {
    showError(e, '导出失败')
  } finally {
    exporting.value = false
  }
}

function statusText(status: number) {
  return status === 1 ? '已启用' : '已禁用'
}

function genderText(gender: number) {
  if (gender === 1) return '男'
  if (gender === 2) return '女'
  return '保密'
}

function difficultyText(d: number) {
  if (d === 1) return '简单'
  if (d === 2) return '中等'
  return '困难'
}

onMounted(fetchList)
</script>

<template>
  <section class="a-page">
    <div class="a-page-head">
      <div>
        <h1>学员管理</h1>
        <p>查看学员学习进度、刷题正确率与面试情况，支持查看详情、启用/禁用账号与导出学员列表。</p>
      </div>
      <div class="a-page-actions">
        <el-button type="primary" :icon="Download" :loading="exporting" @click="handleExport">
          导出学员
        </el-button>
      </div>
    </div>

    <div class="a-card a-filter">
      <el-input
        v-model="filters.keyword"
        placeholder="搜索学员昵称或手机号，回车确认"
        :prefix-icon="Search"
        clearable
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      />
      <el-select v-model="filters.status" placeholder="全部状态" clearable @change="handleSearch">
        <el-option label="已启用" value="1" />
        <el-option label="已禁用" value="0" />
      </el-select>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button :icon="Refresh" @click="resetFilters">重置</el-button>
      <span class="a-filter-count">共 <b>{{ total }}</b> 名学员</span>
    </div>

    <div class="a-card a-table-card">
      <div v-if="selectedRows.length" class="a-batch-bar">
        <span>已选择 <b>{{ selectedRows.length }}</b> 名学员</span>
        <el-button v-permission="'student:edit'" size="small" @click="batchStatus(1)">批量启用</el-button>
        <el-button v-permission="'student:edit'" size="small" @click="batchStatus(0)">批量禁用</el-button>
        <el-button v-permission="'student:delete'" size="small" type="danger" plain @click="batchRemove">
          批量删除
        </el-button>
        <el-button class="a-batch-spacer" size="small" link @click="clearSelection">清空选择</el-button>
      </div>

      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="list"
        row-key="id"
        empty-text="暂无符合条件的学员"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" :reserve-selection="true" />
        <el-table-column label="学员" min-width="200">
          <template #default="{ row }">
            <div class="a-user-cell">
              <span class="a-avatar-initial">
                <img v-if="row.avatar" :src="row.avatar" alt="" />
                <template v-else>{{ row.nickname?.charAt(0) || '学' }}</template>
              </span>
              <div style="min-width: 0">
                <div class="a-cell-main">{{ row.nickname }}</div>
                <span class="a-cell-sub">{{ row.mobile }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="注册时间" min-width="160">
          <template #default="{ row }">
            <span class="a-nowrap">{{ row.createdAt || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="最后登录" min-width="160">
          <template #default="{ row }">
            <span class="a-nowrap" :class="{ 'a-muted': !row.lastLoginAt }">
              {{ row.lastLoginAt || '—' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="学习天数" width="96" align="center">
          <template #default="{ row }">{{ row.studyDays }}</template>
        </el-table-column>
        <el-table-column label="刷题总数" width="96" align="center">
          <template #default="{ row }">{{ row.practiceCount }}</template>
        </el-table-column>
        <el-table-column label="面试次数" width="96" align="center">
          <template #default="{ row }">{{ row.interviewCount }}</template>
        </el-table-column>
        <el-table-column label="状态" width="96" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light" round>
              {{ statusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button
              v-permission="'student:edit'"
              link
              :type="row.status === 1 ? 'warning' : 'success'"
              @click="toggleStatus(row)"
            >
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button v-permission="'student:delete'" link type="danger" @click="removeStudent(row)">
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

    <el-dialog v-model="detailVisible" title="学员详情" width="780px" destroy-on-close>
      <div v-loading="detailLoading" class="a-dialog-body">
        <template v-if="detail">
          <div class="detail-head">
            <span class="a-avatar-initial lg">
              <img v-if="detail.avatar" :src="detail.avatar" alt="" />
              <template v-else>{{ detail.nickname?.charAt(0) || '学' }}</template>
            </span>
            <div style="min-width: 0">
              <h3>{{ detail.nickname }}</h3>
              <p class="a-muted">
                {{ detail.mobile }}
                <template v-if="detail.email"> · {{ detail.email }}</template>
              </p>
              <div class="detail-tags">
                <el-tag :type="detail.status === 1 ? 'success' : 'info'" size="small" round>
                  {{ statusText(detail.status) }}
                </el-tag>
                <el-tag type="info" size="small" effect="plain" round>
                  性别：{{ genderText(detail.gender) }}
                </el-tag>
              </div>
            </div>
          </div>

          <div class="a-stat-row">
            <div class="a-stat-box"><b>{{ detail.studyDays }}</b><small>学习天数</small></div>
            <div class="a-stat-box"><b>{{ detail.courseCount }}</b><small>已学课程</small></div>
            <div class="a-stat-box"><b>{{ detail.practiceCount }}</b><small>刷题总数</small></div>
            <div class="a-stat-box"><b>{{ detail.accuracyRate }}%</b><small>刷题正确率</small></div>
            <div class="a-stat-box"><b>{{ detail.interviewCount }}</b><small>AI 面试次数</small></div>
          </div>

          <div class="a-detail-grid" style="margin-top: 12px">
            <div class="a-detail-item">
              <div class="a-detail-label">注册时间</div>
              <div class="a-detail-value">{{ detail.createdAt || '—' }}</div>
            </div>
            <div class="a-detail-item">
              <div class="a-detail-label">最后登录</div>
              <div class="a-detail-value">{{ detail.lastLoginAt || '—' }}</div>
            </div>
          </div>

          <div class="a-section-title">
            <span>AI 面试记录（{{ interviewTotal }} 场）</span>
          </div>
          <el-table :data="interviews" size="small" empty-text="暂无面试记录">
            <el-table-column label="完成时间" min-width="150">
              <template #default="{ row }">{{ row.completedAt || '—' }}</template>
            </el-table-column>
            <el-table-column label="学科" min-width="150">
              <template #default="{ row }">{{ row.subjectName || '—' }}</template>
            </el-table-column>
            <el-table-column label="难度" width="80" align="center">
              <template #default="{ row }">{{ difficultyText(row.difficulty) }}</template>
            </el-table-column>
            <el-table-column label="题量" width="70" align="center">
              <template #default="{ row }">{{ row.questionCount }}</template>
            </el-table-column>
            <el-table-column label="总分" width="80" align="center">
              <template #default="{ row }">
                {{ row.overallScore == null ? '-' : row.overallScore }}
              </template>
            </el-table-column>
          </el-table>
          <div v-if="interviewTotal > INTERVIEW_PAGE_SIZE" class="interview-pager">
            <el-pagination
              v-model:current-page="interviewPage"
              :total="interviewTotal"
              :page-size="INTERVIEW_PAGE_SIZE"
              layout="prev, pager, next"
              small
              @current-change="fetchInterviews"
            />
          </div>
        </template>
        <div v-else-if="!detailLoading" class="a-empty">暂无学员信息</div>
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
  margin: 0 0 4px;
  font-size: 18px;
  color: var(--ink);
}

.detail-head p {
  margin: 0 0 6px;
  font-size: 13px;
}

.detail-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.interview-pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}
</style>
