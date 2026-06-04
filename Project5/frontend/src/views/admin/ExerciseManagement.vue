<template>
  <div class="exercise-management">
    <div class="page-header">
      <h1 class="page-title">动作管理</h1>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增动作
      </el-button>
    </div>

    <div class="filter-section">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="分类">
          <el-select v-model="filterForm.category" placeholder="全部分类" clearable style="width: 150px;">
            <el-option
              v-for="cat in categories"
              :key="cat"
              :label="cat"
              :value="cat"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="难度">
          <el-select v-model="filterForm.difficultyLevel" placeholder="全部难度" clearable style="width: 150px;">
            <el-option label="初级" :value="1" />
            <el-option label="中级" :value="2" />
            <el-option label="高级" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 150px;">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchExercises">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-section">
      <el-table
        v-loading="loading"
        :data="exerciseList"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="动作名称" width="160" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="120" align="center">
          <template #default="{ row }">
            <el-tag type="info">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="difficultyLevel" label="难度" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getDifficultyType(row.difficultyLevel)">
              {{ getDifficultyText(row.difficultyLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetMuscles" label="目标肌群" width="140" show-overflow-tooltip />
        <el-table-column prop="estimatedDuration" label="预计时长" width="100" align="center">
          <template #default="{ row }">
            {{ row.estimatedDuration ? row.estimatedDuration / 60 + '分钟' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="caloriesBurned" label="消耗卡路里" width="110" align="center">
          <template #default="{ row }">
            {{ row.caloriesBurned || '-' }} 卡
          </template>
        </el-table-column>
        <el-table-column prop="suitableFor" label="适用人群" width="120" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="warning"
              size="small"
              link
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button
              type="danger"
              size="small"
              link
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-section">
        <el-pagination
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchExercises"
          @current-change="fetchExercises"
        />
      </div>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑动作' : '新增动作'"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="动作名称" prop="name">
              <el-input v-model="formData.name" placeholder="请输入动作名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="分类" prop="category">
              <el-select v-model="formData.category" placeholder="请选择分类" style="width: 100%;">
                <el-option
                  v-for="cat in categories"
                  :key="cat"
                  :label="cat"
                  :value="cat"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="难度级别" prop="difficultyLevel">
              <el-select v-model="formData.difficultyLevel" placeholder="请选择难度" style="width: 100%;">
                <el-option label="初级" :value="1" />
                <el-option label="中级" :value="2" />
                <el-option label="高级" :value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="formData.status">
                <el-radio :value="1">启用</el-radio>
                <el-radio :value="0">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="动作描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入动作描述"
          />
        </el-form-item>

        <el-form-item label="标准动作要点" prop="standardPoints">
          <el-input
            v-model="formData.standardPoints"
            type="textarea"
            :rows="4"
            placeholder='请输入标准动作要点，JSON格式，例如：{"steps": ["步骤1", "步骤2"], "tips": ["提示1"]}'
          />
          <div style="font-size: 12px; color: #909399; margin-top: 4px;">
            请输入有效的JSON格式数据
          </div>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="目标肌群" prop="targetMuscles">
              <el-input v-model="formData.targetMuscles" placeholder="请输入目标肌群" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="适用人群" prop="suitableFor">
              <el-input v-model="formData.suitableFor" placeholder="请输入适用人群" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="预计时长(秒)" prop="estimatedDuration">
              <el-input-number
                v-model="formData.estimatedDuration"
                :min="1"
                :max="3600"
                style="width: 100%;"
                placeholder="请输入预计时长（秒）"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="消耗卡路里" prop="caloriesBurned">
              <el-input-number
                v-model="formData.caloriesBurned"
                :min="1"
                :max="1000"
                style="width: 100%;"
                placeholder="请输入消耗卡路里"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="注意事项" prop="caution">
          <el-input
            v-model="formData.caution"
            type="textarea"
            :rows="2"
            placeholder="请输入注意事项"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import {
  getCategories,
  getExerciseList,
  getExerciseDetail,
  addExercise,
  updateExercise,
  deleteExercise
} from '@/api/exercise'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const exerciseList = ref([])
const categories = ref([])

const filterForm = reactive({
  category: '',
  difficultyLevel: null,
  status: null
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const formData = reactive({
  id: null,
  name: '',
  category: '',
  difficultyLevel: null,
  description: '',
  standardPoints: '',
  targetMuscles: '',
  estimatedDuration: null,
  caloriesBurned: null,
  suitableFor: '',
  caution: '',
  status: 1
})

const formRules = {
  name: [
    { required: true, message: '请输入动作名称', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  difficultyLevel: [
    { required: true, message: '请选择难度级别', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入动作描述', trigger: 'blur' }
  ],
  standardPoints: [
    { required: true, message: '请输入标准动作要点', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请输入标准动作要点'))
          return
        }
        try {
          JSON.parse(value)
          callback()
        } catch (e) {
          callback(new Error('标准动作要点必须是有效的JSON格式'))
        }
      },
      trigger: 'blur'
    }
  ],
  targetMuscles: [
    { required: true, message: '请输入目标肌群', trigger: 'blur' }
  ],
  estimatedDuration: [
    { required: true, message: '请输入预计时长', trigger: 'blur' }
  ],
  caloriesBurned: [
    { required: true, message: '请输入消耗卡路里', trigger: 'blur' }
  ],
  suitableFor: [
    { required: true, message: '请输入适用人群', trigger: 'blur' }
  ],
  caution: [
    { required: true, message: '请输入注意事项', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

function getDifficultyText(level) {
  const texts = ['', '初级', '中级', '高级']
  return texts[level] || '未知'
}

function getDifficultyType(level) {
  const types = ['', 'success', 'warning', 'danger']
  return types[level] || 'info'
}

function resetFilter() {
  filterForm.category = ''
  filterForm.difficultyLevel = null
  filterForm.status = null
  pagination.pageNum = 1
  fetchExercises()
}

async function fetchCategories() {
  try {
    categories.value = await getCategories()
  } catch (e) {
    console.error('Failed to fetch categories:', e)
  }
}

async function fetchExercises() {
  loading.value = true
  try {
    const params = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      ...filterForm
    }
    const data = await getExerciseList(params)
    exerciseList.value = data.list || data.records || data || []
    pagination.total = data.total || 0
  } catch (e) {
    console.error('Failed to fetch exercises:', e)
    ElMessage.error('获取动作列表失败')
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

async function handleEdit(row) {
  isEdit.value = true
  resetForm()
  
  try {
    loading.value = true
    const detail = await getExerciseDetail(row.id)
    
    formData.id = detail.id
    formData.name = detail.name
    formData.category = detail.category
    formData.difficultyLevel = detail.difficultyLevel
    formData.description = detail.description
    formData.standardPoints = typeof detail.standardPoints === 'string'
      ? detail.standardPoints
      : JSON.stringify(detail.standardPoints, null, 2)
    formData.targetMuscles = detail.targetMuscles
    formData.estimatedDuration = detail.estimatedDuration
    formData.caloriesBurned = detail.caloriesBurned
    formData.suitableFor = detail.suitableFor
    formData.caution = detail.caution
    formData.status = detail.status
    
    dialogVisible.value = true
  } catch (e) {
    console.error('Failed to fetch exercise detail:', e)
    ElMessage.error('获取动作详情失败')
  } finally {
    loading.value = false
  }
}

function resetForm() {
  formData.id = null
  formData.name = ''
  formData.category = ''
  formData.difficultyLevel = null
  formData.description = ''
  formData.standardPoints = ''
  formData.targetMuscles = ''
  formData.estimatedDuration = null
  formData.caloriesBurned = null
  formData.suitableFor = ''
  formData.caution = ''
  formData.status = 1
  formRef.value?.resetFields()
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitLoading.value = true
    try {
      const submitData = {
        ...formData,
        standardPoints: typeof formData.standardPoints === 'string'
          ? JSON.parse(formData.standardPoints)
          : formData.standardPoints
      }
      
      if (isEdit.value) {
        await updateExercise(submitData)
        ElMessage.success('编辑成功')
      } else {
        await addExercise(submitData)
        ElMessage.success('新增成功')
      }
      
      dialogVisible.value = false
      fetchExercises()
    } catch (e) {
      console.error('Failed to submit exercise:', e)
      ElMessage.error(isEdit.value ? '编辑失败' : '新增失败')
    } finally {
      submitLoading.value = false
    }
  })
}

async function handleToggleStatus(row) {
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}动作「${row.name}」吗？`,
      '操作确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateExercise({
      id: row.id,
      status: newStatus
    })
    ElMessage.success(`${action}成功`)
    fetchExercises()
  } catch (e) {
    if (e !== 'cancel') {
      console.error('Failed to toggle status:', e)
      ElMessage.error(`${action}失败`)
    }
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(
      `确定要删除动作「${row.name}」吗？此操作不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'error',
        confirmButtonClass: 'el-button--danger'
      }
    )
    
    await deleteExercise(row.id)
    ElMessage.success('删除成功')
    fetchExercises()
  } catch (e) {
    if (e !== 'cancel') {
      console.error('Failed to delete exercise:', e)
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  fetchCategories()
  fetchExercises()
})
</script>

<style scoped lang="scss">
.exercise-management {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .page-title {
      font-size: 24px;
      font-weight: 600;
      color: #303133;
      margin: 0;
    }
  }
  
  .filter-section {
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    margin-bottom: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    
    .filter-form {
      margin-bottom: 0;
    }
  }
  
  .table-section {
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    
    .pagination-section {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
  }
}
</style>
