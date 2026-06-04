<template>
  <div class="training-plan">
    <div class="page-header">
      <h1 class="page-title">训练计划</h1>
      <el-button type="primary" @click="showCreateDialog">
        <el-icon><Plus /></el-icon>
        创建新计划
      </el-button>
    </div>

    <div v-loading="loading" class="plan-container">
      <div v-if="plans.length === 0" class="empty-container">
        <el-icon class="empty-icon"><Calendar /></el-icon>
        <p>暂无训练计划</p>
        <el-button type="primary" @click="showCreateDialog">创建第一个计划</el-button>
      </div>

      <div v-for="plan in plans" :key="plan.id" class="card plan-card">
        <div class="plan-header">
          <div class="plan-info">
            <h3 class="plan-name">{{ plan.planName }}</h3>
            <el-tag :type="plan.status === 1 ? 'success' : 'info'" size="large">
              {{ plan.status === 1 ? '进行中' : '已结束' }}
            </el-tag>
          </div>
          <div class="plan-actions">
            <el-button v-if="plan.status === 1" type="warning" size="small" @click="endPlan(plan)">
              结束计划
            </el-button>
            <el-button type="danger" size="small" @click="handleDeletePlan(plan)">
              删除
            </el-button>
          </div>
        </div>

        <div class="plan-desc">{{ plan.description }}</div>

        <div class="plan-meta">
          <div class="meta-item">
            <el-icon><Calendar /></el-icon>
            <span>{{ formatDate(plan.startDate) }} 至 {{ formatDate(plan.endDate) }}</span>
          </div>
          <div class="meta-item">
            <el-icon><Timer /></el-icon>
            <span>每周 {{ plan.frequencyPerWeek }} 次</span>
          </div>
          <div class="meta-item">
            <el-icon><Clock /></el-icon>
            <span>每次 {{ plan.targetDuration }} 分钟</span>
          </div>
          <div class="meta-item">
            <el-icon><Trophy /></el-icon>
            <span>目标：{{ plan.goal || '坚持训练' }}</span>
          </div>
        </div>

        <div class="plan-progress">
          <div class="progress-header">
            <span class="progress-label">执行进度</span>
            <span class="progress-value">{{ getProgressPercent(plan) }}%</span>
          </div>
          <el-progress 
            :percentage="getProgressPercent(plan)" 
            :status="plan.status === 1 ? '' : 'success'"
            :stroke-width="12"
          />
        </div>

        <div class="plan-timeline">
          <div class="timeline-title">
            <el-icon><DataLine /></el-icon>
            <span>执行时间线</span>
          </div>
          <el-timeline>
            <el-timeline-item
              v-for="(item, index) in getTimelineItems(plan)"
              :key="index"
              :timestamp="item.date"
              :type="item.type"
              :icon="item.icon"
            >
              <div class="timeline-content">
                <h4>{{ item.title }}</h4>
                <p v-if="item.desc">{{ item.desc }}</p>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </div>

    <el-dialog v-model="createDialogVisible" title="创建训练计划" width="600px">
      <el-form
        ref="planFormRef"
        :model="planForm"
        :rules="planRules"
        label-width="100px"
      >
        <el-form-item label="计划名称" prop="planName">
          <el-input v-model="planForm.planName" placeholder="请输入计划名称" />
        </el-form-item>

        <el-form-item label="计划描述" prop="description">
          <el-input 
            v-model="planForm.description" 
            type="textarea" 
            :rows="3" 
            placeholder="请输入计划描述" 
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="planForm.startDate"
                type="date"
                placeholder="选择开始日期"
                style="width: 100%;"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate">
              <el-date-picker
                v-model="planForm.endDate"
                type="date"
                placeholder="选择结束日期"
                style="width: 100%;"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="每周频率" prop="frequencyPerWeek">
              <el-input-number 
                v-model="planForm.frequencyPerWeek" 
                :min="1" 
                :max="7" 
                placeholder="每周次数"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目标时长" prop="targetDuration">
              <el-input-number 
                v-model="planForm.targetDuration" 
                :min="5" 
                :max="120" 
                placeholder="分钟/次"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="训练目标" prop="goal">
          <el-input v-model="planForm.goal" placeholder="请输入训练目标" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleCreate">
          创建计划
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Calendar, Timer, Clock, Trophy, DataLine, CircleCheck, CircleClose, Flag, Warning } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { createPlan, getUserPlans, updatePlanStatus, deletePlan as deletePlanApi } from '@/api/plan'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const loading = ref(true)
const submitting = ref(false)
const createDialogVisible = ref(false)
const planFormRef = ref(null)

const plans = ref([])

const planForm = reactive({
  planName: '',
  description: '',
  startDate: '',
  endDate: '',
  frequencyPerWeek: 3,
  targetDuration: 30,
  goal: ''
})

const planRules = {
  planName: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入计划描述', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  frequencyPerWeek: [{ required: true, message: '请输入每周频率', trigger: 'blur' }],
  targetDuration: [{ required: true, message: '请输入目标时长', trigger: 'blur' }]
}

function formatDate(date) {
  return dayjs(date).format('YYYY-MM-DD')
}

function getProgressPercent(plan) {
  const start = dayjs(plan.startDate)
  const end = dayjs(plan.endDate)
  const now = dayjs()
  
  if (now.isBefore(start)) return 0
  if (now.isAfter(end)) return 100
  
  const total = end.diff(start, 'day')
  const passed = now.diff(start, 'day')
  
  return Math.round((passed / total) * 100)
}

function getTimelineItems(plan) {
  const items = []
  const start = dayjs(plan.startDate)
  const end = dayjs(plan.endDate)
  const now = dayjs()
  
  items.push({
    date: start.format('YYYY-MM-DD'),
    title: '计划开始',
    desc: plan.description,
    type: 'primary',
    icon: markRaw(Flag)
  })
  
  const totalDays = end.diff(start, 'day')
  const passedDays = now.isAfter(end) ? totalDays : now.diff(start, 'day')
  
  if (passedDays > 0 && now.isAfter(start)) {
    const completedWeeks = Math.floor(passedDays / 7)
    const expectedSessions = completedWeeks * plan.frequencyPerWeek
    
    if (expectedSessions > 0) {
      const midDate = start.add(Math.floor(totalDays / 2), 'day')
      items.push({
        date: midDate.format('YYYY-MM-DD'),
        title: '训练进行中',
        desc: `已完成约 ${completedWeeks} 周训练，预计完成 ${expectedSessions} 次训练`,
        type: 'success',
        icon: markRaw(CircleCheck)
      })
    }
  }
  
  if (plan.status === 0 || now.isAfter(end)) {
    items.push({
      date: end.format('YYYY-MM-DD'),
      title: '计划结束',
      desc: plan.status === 0 ? '计划已完成' : '计划已结束',
      type: plan.status === 0 ? 'success' : 'warning',
      icon: plan.status === 0 ? markRaw(CircleCheck) : markRaw(Warning)
    })
  } else {
    items.push({
      date: end.format('YYYY-MM-DD'),
      title: '预计完成',
      desc: '继续加油，坚持训练！',
      type: '',
      icon: markRaw(Trophy)
    })
  }
  
  return items
}

function showCreateDialog() {
  resetForm()
  createDialogVisible.value = true
}

function resetForm() {
  planForm.planName = ''
  planForm.description = ''
  planForm.startDate = ''
  planForm.endDate = ''
  planForm.frequencyPerWeek = 3
  planForm.targetDuration = 30
  planForm.goal = ''
  planFormRef.value?.resetFields()
}

async function handleCreate() {
  if (!planFormRef.value) return
  
  try {
    await planFormRef.value.validate()
    
    if (dayjs(planForm.endDate).isBefore(planForm.startDate)) {
      ElMessage.error('结束日期不能早于开始日期')
      return
    }
    
    submitting.value = true
    
    await createPlan({
      userId: userStore.userInfo.id,
      ...planForm,
      status: 1
    })
    
    ElMessage.success('训练计划创建成功')
    createDialogVisible.value = false
    fetchData()
  } catch (e) {
    console.error('Failed to create plan:', e)
  } finally {
    submitting.value = false
  }
}

async function endPlan(plan) {
  try {
    await ElMessageBox.confirm('确定要结束这个训练计划吗？', '提示', {
      type: 'warning'
    })
    
    await updatePlanStatus(plan.id, 0)
    ElMessage.success('计划已结束')
    fetchData()
  } catch (e) {
    if (e !== 'cancel') {
      console.error('Failed to end plan:', e)
    }
  }
}

async function handleDeletePlan(plan) {
  try {
    await ElMessageBox.confirm('确定要删除这个训练计划吗？删除后无法恢复。', '提示', {
      type: 'warning'
    })
    
    await deletePlanApi(plan.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (e) {
    if (e !== 'cancel') {
      console.error('Failed to delete plan:', e)
    }
  }
}

async function fetchData() {
  loading.value = true
  try {
    const data = await getUserPlans(userStore.userInfo.id)
    plans.value = data.sort((a, b) => {
      if (a.status !== b.status) return a.status - b.status
      return new Date(b.startDate) - new Date(a.startDate)
    })
  } catch (e) {
    console.error('Failed to fetch plans:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.training-plan {
  .plan-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .plan-card {
    .plan-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
      
      .plan-info {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .plan-name {
          font-size: 20px;
          font-weight: 600;
          color: #303133;
          margin: 0;
        }
      }
      
      .plan-actions {
        display: flex;
        gap: 8px;
      }
    }
    
    .plan-desc {
      font-size: 14px;
      color: #606266;
      line-height: 1.6;
      margin-bottom: 16px;
      padding: 12px 16px;
      background: #f5f7fa;
      border-radius: 6px;
    }
    
    .plan-meta {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 20px;
      padding: 16px;
      background: #ecf5ff;
      border-radius: 8px;
      
      .meta-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 14px;
        color: #409eff;
        
        .el-icon {
          font-size: 16px;
        }
      }
    }
    
    .plan-progress {
      margin-bottom: 20px;
      
      .progress-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        
        .progress-label {
          font-size: 14px;
          font-weight: 600;
          color: #303133;
        }
        
        .progress-value {
          font-size: 14px;
          font-weight: 600;
          color: #409eff;
        }
      }
    }
    
    .plan-timeline {
      padding-top: 20px;
      border-top: 1px solid #ebeef5;
      
      .timeline-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        
        .el-icon {
          color: #409eff;
        }
      }
      
      :deep(.el-timeline-item__content) {
        padding-left: 0;
      }
      
      .timeline-content {
        h4 {
          font-size: 14px;
          font-weight: 600;
          color: #303133;
          margin: 0 0 4px;
        }
        
        p {
          font-size: 13px;
          color: #909399;
          margin: 0;
        }
      }
    }
  }
  
  @media (max-width: 768px) {
    .plan-card {
      .plan-meta {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  }
}
</style>
