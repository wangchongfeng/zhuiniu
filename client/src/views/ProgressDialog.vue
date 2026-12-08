<template>
  <el-dialog
    :model-value="show"
    @update:model-value="$emit('update:show', $event)"
    :title="`进展记录 — ${event?.title || ''}`"
    width="720px"
    destroy-on-close
  >
    <div v-if="loading" v-loading="true" style="min-height: 100px"></div>
    <template v-else>
      <el-empty v-if="progresses.length === 0" description="暂无进展记录" />

      <div v-for="item in progresses" :key="item.id" class="progress-item">
        <div class="progress-time">{{ formatDate(item.created_at) }}</div>
        <div class="progress-content" v-html="item.content"></div>
      </div>
    </template>

    <el-divider />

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

    <template #footer>
      <el-button @click="$emit('update:show', false)">关闭</el-button>
      <el-button type="primary" :loading="submitting" @click="handleAddProgress">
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
  show: Boolean,
  event: Object,
})

const emit = defineEmits(['update:show'])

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
.progress-item {
  padding: 14px 0;
  border-bottom: 1px solid #ebeef5;
}
.progress-item:last-child {
  border-bottom: none;
}

.progress-time {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
}

.progress-content {
  line-height: 1.7;
  color: #303133;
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
  color: #606266;
  margin-bottom: 10px;
}

.editor-wrapper {
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  overflow: hidden;
}
</style>
