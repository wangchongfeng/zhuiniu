<template>
  <n-modal
    :show="show"
    @update:show="$emit('update:show', $event)"
    preset="card"
    :title="event ? '编辑事件' : '新增事件'"
    :bordered="false"
    style="width: 500px"
    :mask-closable="true"
  >
    <n-form ref="formRef" :model="form" :rules="rules" label-placement="left" label-width="70">
      <n-form-item label="标题" path="title">
        <n-input v-model:value="form.title" placeholder="请输入标题" />
      </n-form-item>

      <n-form-item label="平台" path="platform">
        <n-select
          v-model:value="form.platform"
          placeholder="选择或输入平台"
          filterable
          tag
          :options="platformSelectOptions"
        />
      </n-form-item>

      <n-form-item label="状态">
        <n-select
          v-model:value="form.status"
          :options="statusSelectOptions"
        />
      </n-form-item>

      <n-form-item label="内容">
        <n-input
          v-model:value="form.content"
          type="textarea"
          :rows="4"
          placeholder="选填"
        />
      </n-form-item>
    </n-form>

    <template #action>
      <n-space justify="end">
        <n-button @click="$emit('update:show', false)">取消</n-button>
        <n-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ event ? '保存' : '创建' }}
        </n-button>
      </n-space>
    </template>
  </n-modal>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useMessage } from 'naive-ui'
import { eventApi } from '../api/index.js'

const props = defineProps({
  show: Boolean,
  event: Object,
})

const emit = defineEmits(['update:show', 'success'])

const message = useMessage()
const formRef = ref(null)
const submitting = ref(false)

const statusOptions = ['待跟踪', '进行中', '已结束', '无后续']
const platformOptions = ['微博', '微信', '抖音', '知乎', '百度', '今日头条', 'B站', '小红书']

const statusSelectOptions = statusOptions.map(s => ({ label: s, value: s }))
const platformSelectOptions = platformOptions.map(p => ({ label: p, value: p }))

const form = ref({
  title: '',
  content: '',
  platform: null,
  status: '待跟踪',
})

const rules = {
  title: { required: true, message: '请输入标题', trigger: 'blur' },
  platform: { required: true, type: 'string', message: '请选择平台', trigger: 'change' },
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
    message.success(props.event ? '已保存' : '已创建')
    emit('update:show', false)
    emit('success')
  } finally {
    submitting.value = false
  }
}
</script>
