<template>
  <div class="report-list">
    <div class="page-header">
      <h1 class="page-title">评估报告</h1>
      <el-button type="primary" @click="generateReport">
        <el-icon><Plus /></el-icon>
        生成新报告
      </el-button>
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
        <el-button type="primary" @click="resetFilter">
          <el-icon><Refresh /></el-icon>
          重置筛选
        </el-button>
      </div>
    </div>

    <div v-loading="loading" class="report-grid">
      <div
        v-for="report in reportList"
        :key="report.id"
        class="report-card"
      >
        <div class="report-header">
          <div class="report-date">
            <el-icon><Calendar /></el-icon>
            <span>{{ formatDate(report.reportDate) }}</span>
          </div>
          <el-tag :type="getScoreType(report.totalScore)" effect="dark">
            {{ getScoreLevel(report.totalScore) }}
          </el-tag>
        </div>

        <h3 class="report-title">{{ getExerciseName(report.exerciseId) }}</h3>

        <div class="score-section">
          <div class="total-score">
            <div class="score-ring">
              <el-progress
                type="dashboard"
                :percentage="report.totalScore || 0"
                :color="getScoreColor(report.totalScore)"
                :width="120"
                :show-text="false"
              />
              <div class="score-value">{{ report.totalScore || '--' }}</div>
            </div>
            <div class="score-label">综合得分</div>
          </div>

          <div class="dimension-scores">
            <div class="dimension-item">
              <span class="dimension-name">动作准确度</span>
              <el-progress
                :percentage="report.accuracyScore || 0"
                :stroke-width="8"
                :color="getScoreColor(report.accuracyScore)"
              />
            </div>
            <div class="dimension-item">
              <span class="dimension-name">动作完成度</span>
              <el-progress
                :percentage="report.completenessScore || 0"
                :stroke-width="8"
                :color="getScoreColor(report.completenessScore)"
              />
            </div>
            <div class="dimension-item">
              <span class="dimension-name">动作流畅度</span>
              <el-progress
                :percentage="report.smoothnessScore || 0"
                :stroke-width="8"
                :color="getScoreColor(report.smoothnessScore)"
              />
            </div>
            <div class="dimension-item">
              <span class="dimension-name">身体平衡度</span>
              <el-progress
                :percentage="report.balanceScore || 0"
                :stroke-width="8"
                :color="getScoreColor(report.balanceScore)"
              />
            </div>
          </div>
        </div>

        <div class="report-footer">
          <el-button type="primary" @click="viewDetail(report)">
            <el-icon><View /></el-icon>
            查看详情
          </el-button>
          <el-button @click="downloadReport(report)">
            <el-icon><Download /></el-icon>
            下载报告
          </el-button>
        </div>
      </div>
    </div>

    <div v-if="!loading && reportList.length === 0" class="empty-container">
      <el-icon class="empty-icon"><Document /></el-icon>
      <p>暂无评估报告</p>
      <el-button type="primary" @click="generateReport">
        <el-icon><Plus /></el-icon>
        生成第一份报告
      </el-button>
    </div>

    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :page-sizes="[6, 12, 24]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="fetchData"
        @current-change="fetchData"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Calendar, Plus, Refresh, View, Download, Document } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { getReportList, generateReport as generateReportApi } from '@/api/assessment'
import { getExerciseList } from '@/api/exercise'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const reportList = ref([])
const exercises = ref([])
const dateRange = ref([])
const selectedExercise = ref('')

const pagination = ref({
  page: 1,
  size: 6,
  total: 0
})

function formatDate(time) {
  return dayjs(time).format('YYYY年MM月DD日')
}

function getExerciseName(id) {
  const ex = exercises.value.find(e => e.id === id)
  return ex ? ex.name : '未知动作'
}

function getScoreType(score) {
  if (!score) return 'info'
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
}

function getScoreLevel(score) {
  if (!score) return '未评分'
  if (score >= 90) return '优秀'
  if (score >= 80) return '良好'
  if (score >= 70) return '中等'
  if (score >= 60) return '及格'
  return '待改进'
}

function getScoreColor(score) {
  if (!score) return '#909399'
  if (score >= 80) return '#67c23a'
  if (score >= 60) return '#e6a23c'
  return '#f56c6c'
}

function handleFilter() {
  pagination.value.page = 1
  fetchData()
}

function resetFilter() {
  dateRange.value = []
  selectedExercise.value = ''
  pagination.value.page = 1
  fetchData()
}

function viewDetail(report) {
  router.push(`/report/${report.id}`)
}

function downloadReport(report) {
  ElMessage.success(`报告 ${report.id} 下载功能开发中...`)
}

async function generateReport() {
  try {
    await ElMessageBox.confirm(
      '将基于您最近的训练记录生成一份新的评估报告，是否继续？',
      '生成评估报告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    await generateReportApi({ userId: userStore.userInfo.id })
    ElMessage.success('报告生成成功')
    fetchData()
  } catch (e) {
    if (e !== 'cancel') {
      console.error('Failed to generate report:', e)
      ElMessage.error('生成报告失败')
    }
  }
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

    const [reportsData, exercisesData] = await Promise.all([
      getReportList(params),
      getExerciseList({})
    ])

    reportList.value = reportsData.records || reportsData
    pagination.value.total = reportsData.total || reportsData.length || 0
    exercises.value = exercisesData
  } catch (e) {
    console.error('Failed to fetch report list:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.report-list {
  .filter-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
  }

  .report-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
  }

  .report-card {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }
  }

  .report-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    .report-date {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #909399;
    }
  }

  .report-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 20px;
  }

  .score-section {
    display: flex;
    gap: 24px;
    margin-bottom: 20px;
  }

  .total-score {
    text-align: center;

    .score-ring {
      position: relative;
      width: 120px;
      height: 120px;

      .score-value {
        position: absolute;
        top: 60%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 28px;
        font-weight: bold;
        color: #303133;
      }
    }

    .score-label {
      font-size: 13px;
      color: #909399;
      margin-top: 8px;
    }
  }

  .dimension-scores {
    flex: 1;

    .dimension-item {
      margin-bottom: 12px;

      &:last-child {
        margin-bottom: 0;
      }

      .dimension-name {
        display: block;
        font-size: 12px;
        color: #606266;
        margin-bottom: 4px;
      }
    }
  }

  .report-footer {
    display: flex;
    gap: 12px;
    padding-top: 16px;
    border-top: 1px solid #ebeef5;

    .el-button {
      flex: 1;
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
  }
}
</style>
