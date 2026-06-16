<template>
  <el-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    :title="event ? '编辑事件' : '新增事件'"
    width="500px"
    destroy-on-close
  >
    <el-form :model="form" label-width="80px">
      <el-form-item label="标题" required>
        <el-input v-model="form.title" placeholder="请输入标题" />
      </el-form-item>

      <el-form-item label="平台" required>
        <el-select
          v-model="form.platform"
          filterable
          allow-create
          placeholder="选择或输入平台"
        >
          <el-option
            v-for="p in platformOptions"
            :key="p"
            :label="p"
            :value="p"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="状态">
        <el-select v-model="form.status" placeholder="选择状态">
          <el-option
            v-for="s in statusOptions"
            :key="s"
            :label="s"
            :value="s"
          />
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
      <el-button @click="$emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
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
  modelValue: Boolean,
  event: Object,
})

const emit = defineEmits(['update:modelValue', 'success'])

const statusOptions = ['待跟踪', '进行中', '已结束', '无后续']
const platformOptions = ['微博', '微信', '抖音', '知乎', '百度', '今日头条', 'B站', '小红书']

const submitting = ref(false)
const form = ref({
  title: '',
  content: '',
  platform: '',
  status: '待跟踪',
})

watch(() => props.event, (val) => {
  if (val) {
    form.value = { ...val }
  } else {
    form.value = { title: '', content: '', platform: '', status: '待跟踪' }
  }
}, { immediate: true })

const handleSubmit = async () => {
  if (!form.value.title || !form.value.platform) {
    ElMessage.warning('标题和平台为必填项')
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
    emit('update:modelValue', false)
    emit('success')
  } finally {
    submitting.value = false
  }
}
</script>
