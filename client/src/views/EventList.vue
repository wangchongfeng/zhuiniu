<template>
  <div class="app-container">
    <div class="page-header">
      <h1 class="page-title">追踪者</h1>
      <el-button type="primary" :icon="Plus" @click="openCreateDialog">新增事件</el-button>
    </div>

    <div class="search-bar">
      <el-input
        v-model="searchForm.keyword"
        placeholder="搜索标题或内容"
        clearable
        :prefix-icon="Search"
        style="flex: 1"
        @clear="handleSearch"
        @keyup.enter="handleSearch"
      />

      <el-select
        v-model="searchForm.platform"
        placeholder="选择平台"
        clearable
        style="width: 160px"
        @change="handleSearch"
      >
        <el-option v-for="p in platformOptions" :key="p" :label="p" :value="p" />
      </el-select>

      <el-select
        v-model="searchForm.status"
        placeholder="选择状态"
        clearable
        style="width: 140px"
        @change="handleSearch"
      >
        <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
      </el-select>

      <el-button @click="handleSearch">搜索</el-button>
    </div>

    <el-table
      v-loading="loading"
      :data="events"
      stripe
      border
      style="width: 100%"
      row-key="id"
    >
      <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
      <el-table-column prop="platform" label="平台" width="100" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTypeMap[row.status] || 'info'" size="small" disable-transitions>
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" width="170" sortable sort-by="created_at">
        <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
      </el-table-column>
      <el-table-column label="更新时间" width="170" sortable sort-by="updated_at" :sort-orders="['ascending', 'descending']">
        <template #default="{ row }">{{ formatDate(row.updated_at) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button size="small" text @click="openProgressDialog(row)">进展</el-button>
          <el-button size="small" type="primary" text @click="openEditDialog(row)">编辑</el-button>
          <el-popconfirm title="确定删除该事件？" @confirm="handleDelete(row)">
            <template #reference>
              <el-button size="small" type="danger" text>删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next"
        @current-change="handleSearch"
        @size-change="handleSearch"
      />
    </div>

    <EventForm
      v-model:show="formVisible"
      :event="currentEvent"
      @success="handleSearch"
    />

    <ProgressDialog
      v-model:show="progressVisible"
      :event="currentEvent"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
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
  platform: null,
  status: null,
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

const statusTypeMap = {
  '待跟踪': 'info',
  '进行中': '',
  '已结束': 'success',
  '无后续': 'warning',
}

const fetchEvents = async () => {
  loading.value = true
  try {
    const data = await eventApi.list({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      platform: searchForm.platform || '',
      status: searchForm.status || '',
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

const handleDelete = async (row) => {
  await eventApi.delete(row.id)
  ElMessage.success('已删除')
  fetchEvents()
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(fetchEvents)
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  padding: 32px 40px;
  max-width: 1280px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}

.search-bar {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 16px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

@media (max-width: 768px) {
  .app-container { padding: 16px; }
  .search-bar { flex-wrap: wrap; }
}
</style>
