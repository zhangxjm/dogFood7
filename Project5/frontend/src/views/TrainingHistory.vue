<template>
  <div class="training-history">
    <div class="page-header">
      <h1 class="page-title">训练记录</h1>
    </div>

    <div class="card">
      <div class="filter-bar">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 280px; margin-right: 12px;"
          @change="handleFilter"
        />
        <el-select
          v-model="selectedExercise"
          placeholder="选择动作"
          clearable
          style="width: 180px; margin-right: 12px;"
          @change="handleFilter"
        >
          <el-option
            v-for="ex in exercises"
            :key="ex.id"
            :label="ex.name"
            :value="ex.id"
          />
        </el-select>
        <el-select
          v-model="selectedStatus"
          placeholder="选择状态"
          clearable
          style="width: 150px; margin-right: 12px;"
          @change="handleFilter"
        >
          <el-option label="进行中" :value="1" />
          <el-option label="已完成" :value="2" />
          <el-option label="已取消" :value="3" />
        </el-select>
        <el-button type="primary" @click="resetFilter">
          <el-icon><Refresh /></el-icon>
          重置筛选
        </el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%; margin-top: 20px;"
        stripe
      >
        <el-table-column prop="id" label="记录ID" width="100" />
        <el-table-column label="动作名称" min-width="160">
          <template #default="{ row }">
            <span class="exercise-name">{{ getExerciseName(row.exerciseId) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="训练时间" min-width="180">
          <template #default="{ row }">
            <div class="time-info">
              <span><el-icon><Calendar /></el-icon> {{ formatDate(row.startTime) }}</span>
              <span class="time-detail">{{ formatTime(row.startTime) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="训练时长" width="120">
          <template #default="{ row }">
            <span><el-icon><Timer /></el-icon> {{ formatDuration(row.duration) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="得分" width="120">
          <template #default="{ row }">
            <span :class="['status-badge', getScoreClass(row.totalScore)]">
              {{ row.totalScore || '--' }} 分
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="light">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewDetail(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button
              v-if="row.status === 2 && row.totalScore"
              type="success"
              link
              @click="viewReport(row)"
            >
              <el-icon><Document /></el-icon>
              评估报告
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </div>

    <el-dialog v-model="detailVisible" title="训练详情" width="700px">
      <div v-if="currentSession" class="session-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="动作名称">
            {{ getExerciseName(currentSession.exerciseId) }}
          </el-descriptions-item>
          <el-descriptions-item label="训练状态">
            <el-tag :type="getStatusType(currentSession.status)" effect="light">
              {{ getStatusText(currentSession.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间">
            {{ formatFullTime(currentSession.startTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="结束时间">
            {{ currentSession.endTime ? formatFullTime(currentSession.endTime) : '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="训练时长">
            {{ formatDuration(currentSession.duration) }}
          </el-descriptions-item>
          <el-descriptions-item label="综合得分">
            <span :class="['status-badge', getScoreClass(currentSession.totalScore)]">
              {{ currentSession.totalScore || '--' }} 分
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="动作准确度" span="2">
            <div class="score-progress">
              <el-progress
                :percentage="currentSession.accuracyScore || 0"
                :status="getProgressStatus(currentSession.accuracyScore)"
              />
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="完成度" span="2">
            <div class="score-progress">
              <el-progress
                :percentage="currentSession.completenessScore || 0"
                :status="getProgressStatus(currentSession.completenessScore)"
              />
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="流畅度" span="2">
            <div class="score-progress">
              <el-progress
                :percentage="currentSession.smoothnessScore || 0"
                :status="getProgressStatus(currentSession.smoothnessScore)"
              />
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="反馈信息" span="2">
            <span v-if="currentSession.feedback">{{ currentSession.feedback }}</span>
            <span v-else style="color: #909399;">暂无反馈</span>
          </el-descriptions-item>
        </el-descriptions>

        <div v-if="currentSession.status === 2 && currentSession.totalScore" class="detail-footer">
          <el-button type="success" size="large" @click="viewReport(currentSession)">
            <el-icon><Document /></el-icon>
            查看评估报告
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Refresh, Calendar, Timer, View, Document } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { getTrainingSessions, getSessionDetail } from '@/api/training'
import { getExerciseList } from '@/api/exercise'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const tableData = ref([])
const exercises = ref([])
const dateRange = ref([])
const selectedExercise = ref('')
const selectedStatus = ref('')
const detailVisible = ref(false)
const currentSession = ref(null)

const pagination = ref({
  page: 1,
  size: 10,
  total: 0
})

function formatDuration(seconds) {
  if (!seconds) return '0分钟'
  const mins = Math.floor(seconds / 60)
  if (mins < 60) return `${mins}分钟`
  const hours = Math.floor(mins / 60)
  const remainMins = mins % 60
  return `${hours}小时${remainMins}分钟`
}

function formatTime(time) {
  return dayjs(time).format('HH:mm')
}

function formatDate(time) {
  return dayjs(time).format('YYYY-MM-DD')
}

function formatFullTime(time) {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

function getScoreClass(score) {
  if (!score) return 'status-info'
  if (score >= 80) return 'status-success'
  if (score >= 60) return 'status-warning'
  return 'status-danger'
}

function getStatusType(status) {
  const types = { 1: 'primary', 2: 'success', 3: 'info' }
  return types[status] || 'info'
}

function getStatusText(status) {
  const texts = { 1: '进行中', 2: '已完成', 3: '已取消' }
  return texts[status] || '未知'
}

function getProgressStatus(score) {
  if (!score) return ''
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'exception'
}

function getExerciseName(id) {
  const ex = exercises.value.find(e => e.id === id)
  return ex ? ex.name : '未知动作'
}

function handleFilter() {
  pagination.value.page = 1
  fetchData()
}

function resetFilter() {
  dateRange.value = []
  selectedExercise.value = ''
  selectedStatus.value = ''
  pagination.value.page = 1
  fetchData()
}

async function viewDetail(row) {
  try {
    currentSession.value = await getSessionDetail(row.id)
    detailVisible.value = true
  } catch (e) {
    console.error('Failed to get session detail:', e)
    ElMessage.error('获取详情失败')
  }
}

function viewReport(row) {
  router.push(`/report?sessionId=${row.id}`)
}

async function fetchData() {
  loading.value = true
  try {
    const params = {
      userId: userStore.userInfo.id,
      page: pagination.value.page,
      size: pagination.value.size
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    if (selectedExercise.value) {
      params.exerciseId = selectedExercise.value
    }
    if (selectedStatus.value) {
      params.status = selectedStatus.value
    }

    const [sessionsData, exercisesData] = await Promise.all([
      getTrainingSessions(params),
      getExerciseList({})
    ])

    tableData.value = sessionsData.records || sessionsData
    pagination.value.total = sessionsData.total || sessionsData.length || 0
    exercises.value = exercisesData
  } catch (e) {
    console.error('Failed to fetch training history:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.training-history {
  .filter-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
  }

  .exercise-name {
    font-weight: 500;
    color: #303133;
  }

  .time-info {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .time-detail {
      font-size: 12px;
      color: #909399;
    }

    span {
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .session-detail {
    .score-progress {
      width: 100%;
      max-width: 400px;
    }

    .detail-footer {
      text-align: center;
      padding-top: 20px;
      margin-top: 20px;
      border-top: 1px solid #ebeef5;
    }
  }
}
</style>
