<template>
  <el-dialog
    :model-value="show"
    @update:model-value="$emit('update:show', $event)"
    :title="event ? '编辑事件' : '新增事件'"
    width="500px"
    destroy-on-close
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="70px">
      <el-form-item label="标题" prop="title">
        <el-input v-model="form.title" placeholder="请输入标题" />
      </el-form-item>

      <el-form-item label="平台" prop="platform">
        <el-select
          v-model="form.platform"
          placeholder="选择平台"
          filterable
          allow-create
          default-first-option
          style="width: 100%"
        >
          <el-option v-for="p in platformOptions" :key="p" :label="p" :value="p" />
        </el-select>
      </el-form-item>

      <el-form-item label="状态">
        <el-select v-model="form.status" style="width: 100%">
          <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
        </el-select>
      </el-form-item>

      <el-form-item label="内容">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="4"
          placeholder="选填"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="$emit('update:show', false)">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">
        {{ event ? '保存' : '创建' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { eventApi } from '../api/index.js'

const props = defineProps({
  show: Boolean,
  event: Object,
})

const emit = defineEmits(['update:show', 'success'])

const formRef = ref(null)
const submitting = ref(false)

const statusOptions = ['待跟踪', '进行中', '已结束', '无后续']
const platformOptions = ['微博', '微信', '抖音', '知乎', '百度', '今日头条', 'B站', '小红书']

const form = ref({
  title: '',
  content: '',
  platform: null,
  status: '待跟踪',
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  platform: [{ required: true, message: '请选择平台', trigger: 'change' }],
}

watch(() => props.event, (val) => {
  if (val) {
    form.value = { ...val }
  } else {
    form.value = { title: '', content: '', platform: null, status: '待跟踪' }
  }
}, { immediate: true })

const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  submitting.value = true
  try {
    if (props.event) {
      await eventApi.update(props.event.id, form.value)
    } else {
      await eventApi.create(form.value)
    }
    ElMessage.success(props.event ? '已保存' : '已创建')
    emit('update:show', false)
    emit('success')
  } finally {
    submitting.value = false
  }
}
</script>
