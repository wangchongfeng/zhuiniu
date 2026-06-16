<template>
  <el-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    :title="`进展记录 - ${event?.title || ''}`"
    width="700px"
    destroy-on-close
  >
    <div class="progress-section" v-loading="loading">
      <div v-if="progresses.length === 0" class="empty-tip">暂无进展记录</div>

      <div v-for="item in progresses" :key="item.id" class="progress-item">
        <div class="progress-time">{{ formatDate(item.created_at) }}</div>
        <div class="progress-content" v-html="item.content"></div>
      </div>
    </div>

    <el-divider />

    <div class="new-progress">
      <h4>新增进展</h4>
      <div class="editor-wrapper">
        <Toolbar
          :editor="editorRef"
          :defaultConfig="toolbarConfig"
          style="border-bottom: 1px solid var(--border-color)"
        />
        <Editor
          v-model="newContent"
          :defaultConfig="editorConfig"
          style="height: 200px"
          @onCreated="handleCreated"
        />
      </div>
    </div>

    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">关闭</el-button>
      <el-button type="primary" @click="handleAddProgress" :loading="submitting">
        添加进展
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch, shallowRef, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'
import { progressApi } from '../api/index.js'

const props = defineProps({
  modelValue: Boolean,
  event: Object,
})

const emit = defineEmits(['update:modelValue'])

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
  if (val && props.modelValue) {
    await fetchProgresses()
  }
})

watch(() => props.modelValue, async (val) => {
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
    ElMessage.warning('请输入进展内容')
    return
  }
  submitting.value = true
  try {
    await progressApi.create(props.event.id, { content: newContent.value })
    ElMessage.success('进展已添加')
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
  max-height: 300px;
  overflow-y: auto;
}

.empty-tip {
  text-align: center;
  color: var(--text-secondary);
  padding: 20px;
}

.progress-item {
  padding: 12px;
  border-bottom: 1px solid var(--border-color);
}

.progress-time {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.progress-content {
  line-height: 1.6;
  color: var(--text-primary);
}

.progress-content img {
  max-width: 100%;
  border-radius: 4px;
  margin-top: 8px;
}

.editor-wrapper {
  border: 1px solid var(--border-color);
  border-radius: 4px;
}

:deep(.w-e-text-container) {
  background-color: var(--bg-tertiary) !important;
}

:deep(.w-e-toolbar) {
  background-color: var(--bg-secondary) !important;
  border-color: var(--border-color) !important;
}
</style>
