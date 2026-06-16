<template>
  <div class="event-list">
    <div class="page-header">
      <h1 class="page-title">追踪者</h1>
      <el-button type="primary" @click="openCreateDialog">
        <el-icon><Plus /></el-icon>
        新增事件
      </el-button>
    </div>

    <div class="search-bar">
      <el-input
        v-model="searchForm.keyword"
        placeholder="搜索标题或内容"
        clearable
        @clear="handleSearch"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-select
        v-model="searchForm.platform"
        placeholder="选择平台"
        clearable
        @change="handleSearch"
      >
        <el-option
          v-for="p in platformOptions"
          :key="p"
          :label="p"
          :value="p"
        />
      </el-select>

      <el-select
        v-model="searchForm.status"
        placeholder="选择状态"
        clearable
        @change="handleSearch"
      >
        <el-option
          v-for="s in statusOptions"
          :key="s"
          :label="s"
          :value="s"
        />
      </el-select>

      <el-button @click="handleSearch">搜索</el-button>
    </div>

    <div class="table-wrapper">
      <el-table
        :data="events"
        v-loading="loading"
        @sort-change="handleSortChange"
        :default-sort="{ prop: 'updated_at', order: 'descending' }"
      >
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="platform" label="平台" width="120" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180" sortable="custom">
          <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
        </el-table-column>
        <el-table-column prop="updated_at" label="更新时间" width="180" sortable="custom">
          <template #default="{ row }">{{ formatDate(row.updated_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="openProgressDialog(row)">进展</el-button>
            <el-button size="small" type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-dropdown trigger="click">
              <el-button size="small">更多</el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleStatusChange(row, '待跟踪')">待跟踪</el-dropdown-item>
                  <el-dropdown-item @click="handleStatusChange(row, '进行中')">进行中</el-dropdown-item>
                  <el-dropdown-item @click="handleStatusChange(row, '已结束')">已结束</el-dropdown-item>
                  <el-dropdown-item @click="handleStatusChange(row, '无后续')">无后续</el-dropdown-item>
                  <el-dropdown-item divided @click="handleDelete(row)" style="color: var(--danger-color)">删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next"
        @size-change="handleSearch"
        @current-change="handleSearch"
      />
    </div>

    <EventForm
      v-model="formVisible"
      :event="currentEvent"
      @success="handleSearch"
    />

    <ProgressDialog
      v-model="progressVisible"
      :event="currentEvent"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { eventApi } from '../api/index.js'
import EventForm from './EventForm.vue'
import ProgressDialog from './ProgressDialog.vue'

const statusOptions = ['待跟踪', '进行中', '已结束', '无后续']
const platformOptions = ['微博', '微信', '抖音', '知乎', '百度', '今日头条', 'B站', '小红书']

const loading = ref(false)
const events = ref([])
const currentEvent = ref(null)
const formVisible = ref(false)
const progressVisible = ref(false)

const searchForm = reactive({
  keyword: '',
  platform: '',
  status: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const sortState = reactive({
  sort: 'updated_at',
  order: 'DESC',
})

const fetchEvents = async () => {
  loading.value = true
  try {
    const data = await eventApi.list({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      platform: searchForm.platform,
      status: searchForm.status,
      sort: sortState.sort,
      order: sortState.order,
    })
    events.value = data.list
    pagination.total = data.total
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchEvents()
}

const handleSortChange = ({ prop, order }) => {
  sortState.sort = prop || 'updated_at'
  sortState.order = order === 'ascending' ? 'ASC' : 'DESC'
  fetchEvents()
}

const openCreateDialog = () => {
  currentEvent.value = null
  formVisible.value = true
}

const openEditDialog = (row) => {
  currentEvent.value = { ...row }
  formVisible.value = true
}

const openProgressDialog = (row) => {
  currentEvent.value = row
  progressVisible.value = true
}

const handleStatusChange = async (row, status) => {
  await eventApi.updateStatus(row.id, status)
  ElMessage.success('状态已更新')
  fetchEvents()
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm('确定删除该事件？', '确认', { type: 'warning' })
  await eventApi.delete(row.id)
  ElMessage.success('已删除')
  fetchEvents()
}

const getStatusType = (status) => {
  const map = {
    '待跟踪': 'info',
    '进行中': '',
    '已结束': 'success',
    '无后续': 'warning',
  }
  return map[status] || 'info'
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleString('zh-CN')
}

onMounted(fetchEvents)
</script>

<style scoped>
.event-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0;
  font-size: 24px;
  color: var(--text-primary);
}

.search-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.table-wrapper {
  background: var(--bg-secondary);
  border-radius: 8px;
  border: 1px solid var(--border-color);
  box-shadow: 0 2px 12px var(--shadow-color);
  overflow: hidden;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
}

@media (max-width: 768px) {
  .search-bar {
    flex-direction: column;
  }

  .el-table {
    font-size: 13px;
  }

  .el-button--small {
    padding: 6px 10px;
  }
}
</style>
