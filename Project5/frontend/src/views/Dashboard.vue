<template>
  <div class="dashboard">
    <div class="welcome-section">
      <div class="welcome-text">
        <h2>您好，{{ userInfo?.realName }} 👋</h2>
        <p>今天是 {{ todayStr }}，祝您训练愉快！</p>
      </div>
      <el-button type="primary" size="large" @click="goToTraining">
        <el-icon><VideoPlay /></el-icon>
        开始训练
      </el-button>
    </div>

    <div class="grid-4 mb-20">
      <div class="stat-card">
        <div class="stat-icon primary">
          <el-icon :size="28"><Timer /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.totalSessions }}</div>
          <div class="stat-label">累计训练次数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon success">
          <el-icon :size="28"><Clock /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ formatDuration(stats.totalDuration) }}</div>
          <div class="stat-label">累计训练时长</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon warning">
          <el-icon :size="28"><Medal /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.avgScore }} 分</div>
          <div class="stat-label">平均得分</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon danger">
          <el-icon :size="28"><Sunny /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.todaySessions }}</div>
          <div class="stat-label">今日训练次数</div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title flex-between">
          <span>训练进度</span>
          <el-tag type="primary">最近训练</el-tag>
        </div>
        <div v-loading="loading" class="chart-container">
          <div ref="progressChart" style="width: 100%; height: 300px;"></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title flex-between">
          <span>最近训练记录</span>
          <el-button type="primary" link @click="$router.push('/history')">查看全部</el-button>
        </div>
        <div v-loading="loading" class="recent-list">
          <div v-if="recentSessions.length === 0" class="empty-container">
            <el-icon class="empty-icon"><Document /></el-icon>
            <p>暂无训练记录</p>
          </div>
          <div v-for="session in recentSessions" :key="session.id" class="recent-item">
            <div class="recent-item-header">
              <span class="exercise-name">{{ getExerciseName(session.exerciseId) }}</span>
              <span :class="['status-badge', getScoreClass(session.totalScore)]">
                {{ session.totalScore || '--' }} 分
              </span>
            </div>
            <div class="recent-item-info">
              <span><el-icon><Timer /></el-icon> {{ formatDuration(session.duration) }}</span>
              <span><el-icon><Calendar /></el-icon> {{ formatTime(session.startTime) }}</span>
            </div>
            <div v-if="session.feedback" class="recent-item-feedback">
              {{ session.feedback }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid-2 mt-20">
      <div class="card">
        <div class="card-title">训练计划</div>
        <div v-loading="loading" class="plan-list">
          <div v-if="plans.length === 0" class="empty-container">
            <el-icon class="empty-icon"><Calendar /></el-icon>
            <p>暂无训练计划</p>
          </div>
          <div v-for="plan in plans" :key="plan.id" class="plan-item">
            <div class="plan-item-header">
              <span class="plan-name">{{ plan.planName }}</span>
              <el-tag :type="plan.status === 1 ? 'success' : 'info'">
                {{ plan.status === 1 ? '进行中' : '已结束' }}
              </el-tag>
            </div>
            <div class="plan-item-desc">{{ plan.description }}</div>
            <div class="plan-item-info">
              <span><el-icon><Calendar /></el-icon> {{ formatDate(plan.startDate) }} - {{ formatDate(plan.endDate) }}</span>
              <span><el-icon><Clock /></el-icon> 每周 {{ plan.frequencyPerWeek }} 次</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">健康提醒</div>
        <div v-loading="loading" class="health-section">
          <div v-if="latestHealth" class="health-info">
            <div class="health-grid">
              <div class="health-item">
                <div class="health-label">心率</div>
                <div class="health-value" :class="getHealthClass('heartRate', latestHealth.heartRate)">
                  {{ latestHealth.heartRate || '--' }}
                  <span class="health-unit">次/分</span>
                </div>
              </div>
              <div class="health-item">
                <div class="health-label">血压</div>
                <div class="health-value">
                  {{ latestHealth.bloodPressureHigh || '--' }}/{{ latestHealth.bloodPressureLow || '--' }}
                  <span class="health-unit">mmHg</span>
                </div>
              </div>
              <div class="health-item">
                <div class="health-label">血氧</div>
                <div class="health-value" :class="getHealthClass('bloodOxygen', latestHealth.bloodOxygen)">
                  {{ latestHealth.bloodOxygen || '--' }}
                  <span class="health-unit">%</span>
                </div>
              </div>
              <div class="health-item">
                <div class="health-label">BMI</div>
                <div class="health-value">
                  {{ latestHealth.bmi || '--' }}
                </div>
              </div>
            </div>
            <div class="health-note">
              <el-icon color="#e6a23c"><InfoFilled /></el-icon>
              <span>记录时间：{{ formatDate(latestHealth.recordDate) }}</span>
            </div>
          </div>
          <div v-else class="empty-container">
            <el-icon class="empty-icon"><HeartFilled /></el-icon>
            <p>暂无健康数据</p>
            <el-button type="primary" size="small" @click="$router.push('/health')">
              记录健康数据
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import { getTrainingStats, getRecentSessions } from '@/api/training'
import { getUserPlans } from '@/api/plan'
import { getLatestHealthData } from '@/api/health'
import { getExerciseList } from '@/api/exercise'

const router = useRouter()
const userStore = useUserStore()

const userInfo = computed(() => userStore.userInfo)
const todayStr = computed(() => dayjs().format('YYYY年MM月DD日 dddd'))

const loading = ref(true)
const stats = ref({
  totalSessions: 0,
  totalDuration: 0,
  avgScore: 0,
  todaySessions: 0
})
const recentSessions = ref([])
const plans = ref([])
const latestHealth = ref(null)
const exercises = ref([])
const progressChart = ref(null)
let chartInstance = null

function formatDuration(seconds) {
  if (!seconds) return '0分钟'
  const mins = Math.floor(seconds / 60)
  if (mins < 60) return `${mins}分钟`
  const hours = Math.floor(mins / 60)
  const remainMins = mins % 60
  return `${hours}小时${remainMins}分钟`
}

function formatTime(time) {
  return dayjs(time).format('MM-DD HH:mm')
}

function formatDate(date) {
  return dayjs(date).format('YYYY-MM-DD')
}

function getScoreClass(score) {
  if (!score) return 'status-info'
  if (score >= 80) return 'status-success'
  if (score >= 60) return 'status-warning'
  return 'status-danger'
}

function getExerciseName(id) {
  const ex = exercises.value.find(e => e.id === id)
  return ex ? ex.name : '未知动作'
}

function getHealthClass(type, value) {
  if (!value) return ''
  if (type === 'heartRate') {
    if (value < 60 || value > 100) return 'text-danger'
  }
  if (type === 'bloodOxygen') {
    if (value < 95) return 'text-danger'
  }
  return 'text-success'
}

function goToTraining() {
  router.push('/exercises')
}

function initChart() {
  if (!progressChart.value) return
  
  chartInstance = echarts.init(progressChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value',
      max: 100,
      name: '得分'
    },
    series: [
      {
        name: '训练得分',
        type: 'line',
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        },
        itemStyle: {
          color: '#409eff'
        },
        data: [65, 72, 78, 75, 82, 80, 85]
      }
    ]
  }
  
  chartInstance.setOption(option)
}

async function fetchData() {
  loading.value = true
  try {
    const [statsData, sessionsData, plansData, exercisesData] = await Promise.all([
      getTrainingStats(userInfo.value.id),
      getRecentSessions({ userId: userInfo.value.id, limit: 5 }),
      getUserPlans(userInfo.value.id),
      getExerciseList({})
    ])
    
    stats.value = statsData
    recentSessions.value = sessionsData
    plans.value = plansData
    exercises.value = exercisesData
    
    try {
      latestHealth.value = await getLatestHealthData(userInfo.value.id)
    } catch (e) {}
  } catch (e) {
    console.error('Failed to fetch dashboard data:', e)
  } finally {
    loading.value = false
    await nextTick()
    initChart()
  }
}

onMounted(() => {
  fetchData()
  
  window.addEventListener('resize', () => {
    chartInstance?.resize()
  })
})
</script>

<style scoped lang="scss">
.dashboard {
  .welcome-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    padding: 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    color: #fff;
    
    .welcome-text h2 {
      font-size: 24px;
      margin: 0 0 8px;
    }
    
    .welcome-text p {
      margin: 0;
      opacity: 0.9;
    }
  }
  
  .stat-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    
    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      
      &.primary { background: linear-gradient(135deg, #667eea, #764ba2); }
      &.success { background: linear-gradient(135deg, #11998e, #38ef7d); }
      &.warning { background: linear-gradient(135deg, #f093fb, #f5576c); }
      &.danger { background: linear-gradient(135deg, #fa709a, #fee140); }
    }
    
    .stat-info {
      .stat-value {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }
      
      .stat-label {
        font-size: 13px;
        color: #909399;
      }
    }
  }
  
  .chart-container {
    min-height: 300px;
  }
  
  .recent-list {
    .recent-item {
      padding: 16px;
      border-radius: 8px;
      background: #f5f7fa;
      margin-bottom: 12px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .recent-item-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        
        .exercise-name {
          font-weight: 600;
          color: #303133;
        }
      }
      
      .recent-item-info {
        display: flex;
        gap: 20px;
        font-size: 13px;
        color: #909399;
        margin-bottom: 8px;
        
        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
      
      .recent-item-feedback {
        font-size: 13px;
        color: #606266;
        padding: 8px 12px;
        background: #ecf5ff;
        border-radius: 4px;
      }
    }
  }
  
  .plan-list {
    .plan-item {
      padding: 16px;
      border-radius: 8px;
      background: #f5f7fa;
      margin-bottom: 12px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .plan-item-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        
        .plan-name {
          font-weight: 600;
          color: #303133;
        }
      }
      
      .plan-item-desc {
        font-size: 13px;
        color: #606266;
        margin-bottom: 8px;
      }
      
      .plan-item-info {
        display: flex;
        gap: 20px;
        font-size: 13px;
        color: #909399;
        
        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
  }
  
  .health-section {
    .health-info {
      .health-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
        margin-bottom: 16px;
        
        .health-item {
          text-align: center;
          padding: 16px;
          background: #f5f7fa;
          border-radius: 8px;
          
          .health-label {
            font-size: 13px;
            color: #909399;
            margin-bottom: 8px;
          }
          
          .health-value {
            font-size: 20px;
            font-weight: 600;
            color: #303133;
            
            .health-unit {
              font-size: 12px;
              font-weight: normal;
              color: #909399;
              margin-left: 2px;
            }
          }
        }
      }
      
      .health-note {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px;
        background: #fdf6ec;
        border-radius: 6px;
        font-size: 13px;
        color: #e6a23c;
      }
    }
  }
}
</style>
