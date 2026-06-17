<template>
  <n-modal
    :show="show"
    @update:show="$emit('update:show', $event)"
    preset="card"
    :title="`进展记录 — ${event?.title || ''}`"
    :bordered="false"
    style="width: 720px"
    :mask-closable="true"
  >
    <div class="progress-section" v-if="!loading">
      <n-empty v-if="progresses.length === 0" description="暂无进展记录" style="padding: 32px 0" />

      <div v-for="item in progresses" :key="item.id" class="progress-item">
        <div class="progress-time">{{ formatDate(item.created_at) }}</div>
        <div class="progress-content" v-html="item.content"></div>
      </div>
    </div>
    <n-spin v-else style="padding: 32px 0; display: flex; justify-content: center" />

    <n-divider />

    <div class="new-progress">
      <div class="section-label">新增进展</div>
      <div class="editor-wrapper">
        <Toolbar
          :editor="editorRef"
          :defaultConfig="toolbarConfig"
          class="editor-toolbar"
        />
        <Editor
          v-model="newContent"
          :defaultConfig="editorConfig"
          style="height: 200px"
          @onCreated="handleCreated"
        />
      </div>
    </div>

    <template #action>
      <n-space justify="end">
        <n-button @click="$emit('update:show', false)">关闭</n-button>
        <n-button type="primary" :loading="submitting" @click="handleAddProgress">
          添加进展
        </n-button>
      </n-space>
    </template>
  </n-modal>
</template>

<script setup>
import { ref, watch, shallowRef, onBeforeUnmount } from 'vue'
import { useMessage } from 'naive-ui'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'
import { progressApi } from '../api/index.js'

const props = defineProps({
  show: Boolean,
  event: Object,
})

const emit = defineEmits(['update:show'])

const message = useMessage()
const loading = ref(false)
const submitting = ref(false)
const progresses = ref([])
const newContent = ref('')
const editorRef = shallowRef(null)

const toolbarConfig = {
  toolbarKeys: [
    'bold', 'italic', 'underline', 'through',
    '|',
    'color', 'bgColor',
    '|',
    'bulletedList', 'numberedList',
    '|',
    'justifyLeft', 'justifyCenter', 'justifyRight',
    '|',
    'uploadImage',
  ],
}

const editorConfig = {
  placeholder: '输入进展内容，支持粘贴图片...',
  MENU_CONF: {
    uploadImage: {
      customUpload: (file, insertFn) => {
        const reader = new FileReader()
        reader.onload = () => {
          insertFn(reader.result, file.name, reader.result)
        }
        reader.readAsDataURL(file)
      },
    },
  },
}

const handleCreated = (editor) => {
  editorRef.value = editor
}

onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor) editor.destroy()
})

watch(() => props.event, async (val) => {
  if (val && props.show) {
    await fetchProgresses()
  }
})

watch(() => props.show, async (val) => {
  if (val && props.event) {
    await fetchProgresses()
  }
})

const fetchProgresses = async () => {
  loading.value = true
  try {
    progresses.value = await progressApi.list(props.event.id)
  } finally {
    loading.value = false
  }
}

const handleAddProgress = async () => {
  if (!newContent.value || newContent.value === '<p><br></p>') {
    message.warning('请输入进展内容')
    return
  }
  submitting.value = true
  try {
    await progressApi.create(props.event.id, { content: newContent.value })
    message.success('进展已添加')
    newContent.value = ''
    await fetchProgresses()
  } finally {
    submitting.value = false
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString('zh-CN')
}
</script>

<style scoped>
.progress-section {
  max-height: 280px;
  overflow-y: auto;
}

.progress-item {
  padding: 14px 0;
  border-bottom: 1px solid #2a2a32;
}
.progress-item:last-child {
  border-bottom: none;
}

.progress-time {
  font-size: 12px;
  color: #666;
  margin-bottom: 6px;
}

.progress-content {
  line-height: 1.7;
  color: #e0e0e0;
  font-size: 14px;
}

.progress-content img {
  max-width: 100%;
  border-radius: 6px;
  margin-top: 8px;
}

.section-label {
  font-size: 13px;
  font-weight: 600;
  color: #888;
  margin-bottom: 10px;
}

.editor-wrapper {
  border: 1px solid #333;
  border-radius: 8px;
  overflow: hidden;
}

:deep(.editor-toolbar) {
  border-bottom: 1px solid #333 !important;
  background-color: #222 !important;
}

:deep(.w-e-text-container) {
  background-color: #1e1e24 !important;
  min-height: 160px;
}
:deep(.w-e-text-container [data-slate-editor]) {
  min-height: 160px !important;
  padding: 12px !important;
  color: #e0e0e0 !important;
}
:deep(.w-e-text-placeholder) {
  color: #555 !important;
}
:deep(.w-e-bar-item button) {
  color: #999 !important;
}
:deep(.w-e-bar-item button:hover) {
  background-color: #333 !important;
  color: #e0e0e0 !important;
}
</style>
