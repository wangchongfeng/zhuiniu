<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-dialog-provider>
        <div class="app-container">
          <div class="page-header">
            <h1 class="page-title">追踪者</h1>
            <n-button type="primary" @click="openCreateDialog">
              <template #icon><n-icon><add-outline /></n-icon></template>
              新增事件
            </n-button>
          </div>

          <div class="search-bar">
            <n-input
              v-model:value="searchForm.keyword"
              placeholder="搜索标题或内容"
              clearable
              @clear="handleSearch"
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <n-icon><search-outline /></n-icon>
              </template>
            </n-input>

            <n-select
              v-model:value="searchForm.platform"
              placeholder="选择平台"
              clearable
              :options="platformSelectOptions"
              @update:value="handleSearch"
              style="width: 160px"
            />

            <n-select
              v-model:value="searchForm.status"
              placeholder="选择状态"
              clearable
              :options="statusSelectOptions"
              @update:value="handleSearch"
              style="width: 140px"
            />

            <n-button @click="handleSearch">搜索</n-button>
          </div>

          <div class="table-wrapper">
            <n-data-table
              :columns="columns"
              :data="events"
              :loading="loading"
              :row-key="row => row.id"
              :bordered="false"
              :single-line="false"
              striped
              size="small"
              @update:sorter="handleSortChange"
            />
          </div>

          <div class="pagination-wrapper">
            <n-pagination
              v-model:page="pagination.page"
              v-model:page-size="pagination.pageSize"
              :page-sizes="[20, 50, 100]"
              :item-count="pagination.total"
              show-size-picker
              @update:page="handleSearch"
              @update:page-size="handleSearch"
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
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup>
import { ref, reactive, h, onMounted } from 'vue'
import { darkTheme } from 'naive-ui'
import { NButton, NTag, NSpace, NPopconfirm, useMessage } from 'naive-ui'
import { AddOutline, SearchOutline } from '@vicons/ionicons5'
import { eventApi } from '../api/index.js'
import EventForm from './EventForm.vue'
import ProgressDialog from './ProgressDialog.vue'

const message = useMessage()

const themeOverrides = {
  common: {
    primaryColor: '#4a9eff',
    primaryColorHover: '#3d8ae6',
    primaryColorPressed: '#2d7ad6',
    borderRadius: '6px',
    borderRadiusSmall: '4px',
  },
  Card: {
    color: '#1e1e24',
    borderColor: '#2a2a32',
  },
  DataTable: {
    thColor: '#222228',
    tdColor: '#1e1e24',
    borderColor: '#2a2a32',
    borderRadius: '8px',
  },
  Input: {
    color: '#222228',
    border: '1px solid #333',
    borderHover: '1px solid #555',
    borderFocus: '1px solid #4a9eff',
    colorFocus: '#222228',
    placeholderColor: '#555',
  },
  Select: {
    peers: {
      InternalSelection: {
        color: '#222228',
        border: '1px solid #333',
        borderHover: '1px solid #555',
        borderFocus: '1px solid #4a9eff',
        placeholderColor: '#555',
      },
      InternalSelectMenu: {
        color: '#282830',
        optionColorHover: '#333340',
        optionColorActive: '#2a3a50',
        optionTextColor: '#e0e0e0',
        optionTextColorActive: '#4a9eff',
        borderRadius: '8px',
      },
    },
  },
  Tag: {
    borderRadius: '4px',
  },
  Dialog: {
    color: '#1e1e24',
    textColor: '#e0e0e0',
    borderRadius: '12px',
  },
  Pagination: {
    itemColor: '#222228',
    itemColorHover: '#333340',
    itemTextColor: '#999',
    itemTextColorHover: '#e0e0e0',
    itemColorActive: '#4a9eff',
    itemTextColorActive: '#fff',
    buttonColor: '#222228',
    buttonTextColor: '#999',
    buttonTextColorHover: '#e0e0e0',
    buttonIconColor: '#999',
    buttonIconColorHover: '#e0e0e0',
  },
}

const statusOptions = ['待跟踪', '进行中', '已结束', '无后续']
const platformOptions = ['微博', '微信', '抖音', '知乎', '百度', '今日头条', 'B站', '小红书']

const statusSelectOptions = statusOptions.map(s => ({ label: s, value: s }))
const platformSelectOptions = platformOptions.map(p => ({ label: p, value: p }))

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
  '待跟踪': 'default',
  '进行中': 'info',
  '已结束': 'success',
  '无后续': 'warning',
}

const columns = [
  {
    title: '标题',
    key: 'title',
    ellipsis: { tooltip: true },
    minWidth: 180,
  },
  {
    title: '平台',
    key: 'platform',
    width: 100,
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return h(NTag, { type: statusTypeMap[row.status] || 'default', size: 'small', bordered: false }, { default: () => row.status })
    }
  },
  {
    title: '创建时间',
    key: 'created_at',
    width: 170,
    sorter: true,
    render(row) { return formatDate(row.created_at) }
  },
  {
    title: '更新时间',
    key: 'updated_at',
    width: 170,
    sorter: true,
    defaultSortOrder: 'descend',
    render(row) { return formatDate(row.updated_at) }
  },
  {
    title: '操作',
    key: 'actions',
    width: 240,
    fixed: 'right',
    render(row) {
      return h(NSpace, { size: 6 }, {
        default: () => [
          h(NButton, { size: 'small', quaternary: true, onClick: () => openProgressDialog(row) }, { default: () => '进展' }),
          h(NButton, { size: 'small', type: 'primary', quaternary: true, onClick: () => openEditDialog(row) }, { default: () => '编辑' }),
          h(NPopconfirm, {
            onPositiveClick: () => handleDelete(row),
          }, {
            trigger: () => h(NButton, { size: 'small', quaternary: true, type: 'error' }, { default: () => '删除' }),
            default: () => '确定删除该事件？',
          }),
        ]
      })
    }
  },
]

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

const handleSortChange = (sorter) => {
  if (sorter && sorter.columnKey) {
    sortState.sort = sorter.columnKey
    sortState.order = sorter.order === 'ascend' ? 'ASC' : 'DESC'
  } else {
    sortState.sort = 'updated_at'
    sortState.order = 'DESC'
  }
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
  message.success('已删除')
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
  color: #e0e0e0;
  letter-spacing: -0.5px;
}

.search-bar {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 16px;
}
.search-bar :deep(.n-input) {
  flex: 1;
}

.table-wrapper {
  border-radius: 10px;
  overflow: hidden;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

@media (max-width: 768px) {
  .app-container {
    padding: 16px;
  }
  .search-bar {
    flex-wrap: wrap;
  }
  .search-bar :deep(.n-input) {
    min-width: 100%;
  }
  .search-bar :deep(.n-select) {
    width: 100% !important;
  }
}
</style>
