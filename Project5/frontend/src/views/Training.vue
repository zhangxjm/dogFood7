<template>
  <div class="training-page">
    <div class="training-header">
      <div class="header-left">
        <el-button @click="goBack" size="large">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
      </div>
      <div class="header-center">
        <h1 class="training-title">{{ exercise?.name || '加载中...' }}</h1>
        <div class="connection-status">
          <span :class="['status-dot', connectionStatus]"></span>
          <span class="status-text">{{ statusText }}</span>
        </div>
      </div>
      <div class="header-right">
        <div class="timer-display">
          <el-icon :size="24"><Timer /></el-icon>
          <span class="timer-value">{{ formatTime(elapsedTime) }}</span>
        </div>
      </div>
    </div>

    <div class="training-content">
      <div class="left-panel">
        <div class="card exercise-info-card">
          <div class="card-title">
            <el-icon><InfoFilled /></el-icon>
            动作详情
          </div>
          <div v-loading="loading" class="exercise-detail">
            <h3 class="exercise-name">{{ exercise?.name }}</h3>
            <div class="exercise-meta">
              <el-tag type="primary" size="large">
                {{ exercise?.category }}
              </el-tag>
              <el-tag :type="getDifficultyType(exercise?.difficultyLevel)" size="large">
                {{ getDifficultyText(exercise?.difficultyLevel) }}
              </el-tag>
              <el-tag type="warning" size="large">
                预计 {{ exercise?.estimatedDuration / 60 }} 分钟
              </el-tag>
            </div>
            <div class="detail-section">
              <div class="section-label">动作描述</div>
              <p class="section-content">{{ exercise?.description }}</p>
            </div>
            <div class="detail-section">
              <div class="section-label">目标肌群</div>
              <p class="section-content">{{ exercise?.targetMuscles }}</p>
            </div>
            <div class="detail-section caution-section">
              <div class="section-label">
                <el-icon color="#f56c6c"><WarningFilled /></el-icon>
                注意事项
              </div>
              <p class="section-content caution-text">{{ exercise?.caution }}</p>
            </div>
          </div>
        </div>

        <div class="card feedback-card">
          <div class="card-title">
            <el-icon><ChatDotRound /></el-icon>
            实时反馈
          </div>
          <div class="feedback-content">
            <div class="current-feedback">
              <div class="feedback-label">当前状态</div>
              <div :class="['feedback-value', getFeedbackClass(currentFeedback)]">
                {{ currentFeedback || '等待开始...' }}
              </div>
            </div>
            <div class="correction-section">
              <div class="section-label">矫正建议</div>
              <div v-if="corrections.length === 0" class="empty-corrections">
                <el-icon><CircleCheckFilled /></el-icon>
                <span>暂无矫正建议，继续保持！</span>
              </div>
              <ul v-else class="correction-list">
                <li v-for="(item, index) in corrections" :key="index" class="correction-item">
                  <el-icon color="#e6a23c"><Warning /></el-icon>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div class="center-panel">
        <div class="card scores-card">
          <div class="scores-grid">
            <div class="score-item">
              <div class="score-circle" :style="{ '--score-color': getScoreColor(accuracyScore) }">
                <svg class="score-svg" viewBox="0 0 120 120">
                  <circle class="score-bg" cx="60" cy="60" r="54"></circle>
                  <circle 
                    class="score-progress" 
                    cx="60" 
                    cy="60" 
                    r="54"
                    :style="{ strokeDashoffset: 339.292 * (1 - accuracyScore / 100) }"
                  ></circle>
                </svg>
                <div class="score-value">{{ accuracyScore }}</div>
                <div class="score-unit">分</div>
              </div>
              <div class="score-label">准确度</div>
            </div>
            <div class="score-item">
              <div class="score-circle" :style="{ '--score-color': getScoreColor(postureScore) }">
                <svg class="score-svg" viewBox="0 0 120 120">
                  <circle class="score-bg" cx="60" cy="60" r="54"></circle>
                  <circle 
                    class="score-progress" 
                    cx="60" 
                    cy="60" 
                    r="54"
                    :style="{ strokeDashoffset: 339.292 * (1 - postureScore / 100) }"
                  ></circle>
                </svg>
                <div class="score-value">{{ postureScore }}</div>
                <div class="score-unit">分</div>
              </div>
              <div class="score-label">姿势</div>
            </div>
            <div class="score-item">
              <div class="score-circle" :style="{ '--score-color': getScoreColor(totalScore) }">
                <svg class="score-svg" viewBox="0 0 120 120">
                  <circle class="score-bg" cx="60" cy="60" r="54"></circle>
                  <circle 
                    class="score-progress" 
                    cx="60" 
                    cy="60" 
                    r="54"
                    :style="{ strokeDashoffset: 339.292 * (1 - totalScore / 100) }"
                  ></circle>
                </svg>
                <div class="score-value">{{ totalScore }}</div>
                <div class="score-unit">分</div>
              </div>
              <div class="score-label">综合得分</div>
            </div>
          </div>
        </div>

        <div class="card chart-card">
          <div class="card-title flex-between">
            <span>
              <el-icon><TrendCharts /></el-icon>
              得分变化趋势
            </span>
            <el-tag type="info">实时更新</el-tag>
          </div>
          <div ref="chartRef" class="chart-container"></div>
        </div>

        <div class="control-buttons">
          <el-button 
            v-if="!isTraining && !isPaused" 
            type="success" 
            size="large" 
            @click="startTraining"
            class="control-btn start-btn"
          >
            <el-icon><VideoPlay /></el-icon>
            开始训练
          </el-button>
          <el-button 
            v-if="isTraining && !isPaused" 
            type="warning" 
            size="large" 
            @click="pauseTraining"
            class="control-btn pause-btn"
          >
            <el-icon><VideoPause /></el-icon>
            暂停训练
          </el-button>
          <el-button 
            v-if="isPaused" 
            type="success" 
            size="large" 
            @click="resumeTraining"
            class="control-btn resume-btn"
          >
            <el-icon><VideoPlay /></el-icon>
            继续训练
          </el-button>
          <el-button 
            type="danger" 
            size="large" 
            @click="endTraining"
            class="control-btn end-btn"
            :disabled="!isTraining && !isPaused"
          >
            <el-icon><SwitchButton /></el-icon>
            结束训练
          </el-button>
        </div>
      </div>
    </div>

    <el-dialog 
      v-model="endConfirmVisible" 
      title="结束训练" 
      width="400px"
    >
      <div class="end-confirm-content">
        <el-icon :size="48" color="#e6a23c"><WarningFilled /></el-icon>
        <p>确定要结束本次训练吗？</p>
        <p class="confirm-tip">结束后将生成训练报告</p>
      </div>
      <template #footer>
        <el-button @click="endConfirmVisible = false" size="large">取消</el-button>
        <el-button type="danger" size="large" @click="confirmEndTraining">确定结束</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { 
  ArrowLeft, Timer, InfoFilled, WarningFilled, Warning,
  ChatDotRound, CircleCheckFilled, TrendCharts,
  VideoPlay, VideoPause, SwitchButton
} from '@element-plus/icons-vue'
import { TrainingWebSocket } from '@/utils/websocket'
import { getExerciseDetail } from '@/api/exercise'
import { endTraining as endTrainingApi } from '@/api/training'

const route = useRoute()
const router = useRouter()

const exerciseId = computed(() => route.params.exerciseId)
const sessionId = computed(() => route.query.sessionId)

const loading = ref(true)
const exercise = ref(null)
const connectionStatus = ref('disconnected')
const isTraining = ref(false)
const isPaused = ref(false)
const elapsedTime = ref(0)
const accuracyScore = ref(0)
const postureScore = ref(0)
const totalScore = ref(0)
const currentFeedback = ref('')
const corrections = ref([])
const endConfirmVisible = ref(false)

const chartRef = ref(null)
let chartInstance = null
let ws = null
let timerInterval = null
let frameInterval = null
let pingInterval = null
const scoreHistory = ref([])
const timeLabels = ref([])

const statusText = computed(() => {
  const statusMap = {
    'connected': '已连接',
    'connecting': '连接中...',
    'disconnected': '未连接',
    'error': '连接错误'
  }
  return statusMap[connectionStatus.value] || '未知'
})

function getDifficultyType(level) {
  const types = ['', 'success', 'warning', 'danger']
  return types[level] || 'info'
}

function getDifficultyText(level) {
  const texts = ['', '初级', '中级', '高级']
  return texts[level] || '未知'
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

function getScoreColor(score) {
  if (score >= 80) return '#67c23a'
  if (score >= 60) return '#e6a23c'
  return '#f56c6c'
}

function getFeedbackClass(feedback) {
  if (!feedback) return 'feedback-waiting'
  if (feedback.includes('优秀') || feedback.includes('很好') || feedback.includes('正确')) {
    return 'feedback-good'
  }
  if (feedback.includes('注意') || feedback.includes('调整')) {
    return 'feedback-warning'
  }
  return 'feedback-normal'
}

function goBack() {
  router.back()
}

function initChart() {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>得分: {c}分'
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
      data: timeLabels.value,
      name: '时间',
      nameTextStyle: {
        fontSize: 14
      },
      axisLabel: {
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      max: 100,
      min: 0,
      name: '得分',
      nameTextStyle: {
        fontSize: 14
      },
      axisLabel: {
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          type: 'dashed'
        }
      }
    },
    series: [
      {
        name: '综合得分',
        type: 'line',
        smooth: true,
        data: scoreHistory.value,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.4)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.05)' }
          ])
        },
        itemStyle: {
          color: '#67c23a'
        },
        lineStyle: {
          width: 3
        }
      }
    ]
  }
  
  chartInstance.setOption(option)
}

function updateChart() {
  if (!chartInstance) return
  
  chartInstance.setOption({
    xAxis: {
      data: timeLabels.value
    },
    series: [{
      data: scoreHistory.value
    }]
  })
}

function initWebSocket() {
  if (!sessionId.value) {
    ElMessage.error('缺少会话ID')
    return
  }
  
  connectionStatus.value = 'connecting'
  ws = new TrainingWebSocket(sessionId.value)
  
  ws.onOpen = () => {
    connectionStatus.value = 'connected'
    ElMessage.success('已连接到训练服务')
    
    if (exerciseId.value) {
      ws.setExercise(exerciseId.value)
    }
    
    pingInterval = setInterval(() => {
      ws.ping()
    }, 30000)
  }
  
  ws.onMessage = (data) => {
    handleWebSocketMessage(data)
  }
  
  ws.onClose = () => {
    connectionStatus.value = 'disconnected'
    if (pingInterval) {
      clearInterval(pingInterval)
      pingInterval = null
    }
  }
  
  ws.onError = () => {
    connectionStatus.value = 'error'
    ElMessage.error('连接出错')
  }
  
  ws.connect()
}

function handleWebSocketMessage(data) {
  if (data.type === 'analysis') {
    accuracyScore.value = data.accuracyScore || 0
    postureScore.value = data.postureScore || 0
    totalScore.value = data.totalScore || 0
    currentFeedback.value = data.feedback || ''
    
    if (data.corrections && data.corrections.length > 0) {
      corrections.value = [...data.corrections]
    }
    
    const currentTime = formatTime(elapsedTime.value)
    scoreHistory.value.push(totalScore.value)
    timeLabels.value.push(currentTime)
    
    if (scoreHistory.value.length > 60) {
      scoreHistory.value.shift()
      timeLabels.value.shift()
    }
    
    updateChart()
  } else if (data.type === 'feedback') {
    currentFeedback.value = data.message || ''
    if (data.correction) {
      corrections.value.push(data.correction)
      if (corrections.value.length > 5) {
        corrections.value.shift()
      }
    }
  } else if (data.type === 'pong') {
  }
}

function generateMockFrameData() {
  const jointAngles = {
    leftShoulder: 30 + Math.random() * 20,
    rightShoulder: 30 + Math.random() * 20,
    leftElbow: 90 + Math.random() * 30,
    rightElbow: 90 + Math.random() * 30,
    leftHip: 10 + Math.random() * 15,
    rightHip: 10 + Math.random() * 15,
    leftKnee: 5 + Math.random() * 10,
    rightKnee: 5 + Math.random() * 10,
    torso: Math.random() * 10 - 5
  }
  
  return {
    timestamp: Date.now(),
    jointAngles,
    confidence: 0.85 + Math.random() * 0.15
  }
}

function startTraining() {
  if (!ws || !ws.isConnected()) {
    ElMessage.warning('正在连接训练服务，请稍候...')
    return
  }
  
  isTraining.value = true
  isPaused.value = false
  corrections.value = []
  
  timerInterval = setInterval(() => {
    elapsedTime.value++
  }, 1000)
  
  frameInterval = setInterval(() => {
    if (isTraining.value && !isPaused.value && ws && ws.isConnected()) {
      const frameData = generateMockFrameData()
      ws.sendFrame(frameData)
      
      if (Math.random() > 0.7) {
        const mockAnalysis = {
          type: 'analysis',
          accuracyScore: Math.floor(60 + Math.random() * 35),
          postureScore: Math.floor(60 + Math.random() * 35),
          totalScore: Math.floor(60 + Math.random() * 35),
          feedback: getRandomFeedback(),
          corrections: getRandomCorrections()
        }
        handleWebSocketMessage(mockAnalysis)
      }
    }
  }, 500)
  
  ElMessage.success('训练开始！请跟随提示完成动作')
}

function getRandomFeedback() {
  const feedbacks = [
    '动作标准，继续保持！',
    '很好，节奏稳定',
    '做得不错，注意呼吸',
    '动作幅度可以再大一点',
    '注意保持背部挺直',
    '非常好，动作流畅'
  ]
  return feedbacks[Math.floor(Math.random() * feedbacks.length)]
}

function getRandomCorrections() {
  const allCorrections = [
    '请保持膝盖与脚尖方向一致',
    '注意不要弯腰驼背',
    '手臂可以再抬高一点',
    '请放慢动作速度',
    '注意保持重心稳定',
    '呼吸要均匀，不要憋气'
  ]
  const count = Math.floor(Math.random() * 3)
  const result = []
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * allCorrections.length)
    if (!result.includes(allCorrections[idx])) {
      result.push(allCorrections[idx])
    }
  }
  return result
}

function pauseTraining() {
  isPaused.value = true
  ElMessage.info('训练已暂停')
}

function resumeTraining() {
  isPaused.value = false
  ElMessage.success('训练继续')
}

function endTraining() {
  endConfirmVisible.value = true
}

async function confirmEndTraining() {
  endConfirmVisible.value = false
  
  stopIntervals()
  isTraining.value = false
  isPaused.value = false
  
  try {
    await endTrainingApi(sessionId.value)
    ElMessage.success('训练结束，正在生成报告...')
    
    setTimeout(() => {
      router.push(`/report/${sessionId.value}`)
    }, 1000)
  } catch (e) {
    console.error('Failed to end training:', e)
    ElMessage.error('结束训练失败，请重试')
  }
}

function stopIntervals() {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
  if (frameInterval) {
    clearInterval(frameInterval)
    frameInterval = null
  }
  if (pingInterval) {
    clearInterval(pingInterval)
    pingInterval = null
  }
}

async function fetchExerciseDetail() {
  if (!exerciseId.value) return
  
  loading.value = true
  try {
    exercise.value = await getExerciseDetail(exerciseId.value)
  } catch (e) {
    console.error('Failed to fetch exercise detail:', e)
    ElMessage.error('获取动作详情失败')
  } finally {
    loading.value = false
    await nextTick()
    initChart()
  }
}

onMounted(() => {
  fetchExerciseDetail()
  initWebSocket()
  
  window.addEventListener('resize', () => {
    chartInstance?.resize()
  })
})

onUnmounted(() => {
  stopIntervals()
  if (ws) {
    ws.close()
    ws = null
  }
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})

watch(isTraining, (newVal) => {
  if (!newVal) {
    stopIntervals()
  }
})
</script>

<style scoped lang="scss">
.training-page {
  min-height: 100%;
  background: linear-gradient(135deg, #fef6e4 0%, #f3d2c1 100%);
  padding: 20px;
  
  .training-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #fff;
    padding: 20px 24px;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    margin-bottom: 20px;
    
    .header-left {
      min-width: 120px;
    }
    
    .header-center {
      text-align: center;
      flex: 1;
      
      .training-title {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 8px;
      }
      
      .connection-status {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        
        .status-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #909399;
          
          &.connected {
            background: #67c23a;
            box-shadow: 0 0 8px #67c23a;
          }
          
          &.connecting {
            background: #e6a23c;
            animation: pulse 1s infinite;
          }
          
          &.error {
            background: #f56c6c;
          }
        }
        
        .status-text {
          font-size: 14px;
          color: #606266;
        }
      }
    }
    
    .header-right {
      min-width: 120px;
      display: flex;
      justify-content: flex-end;
      
      .timer-display {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 8px;
        color: #fff;
        
        .timer-value {
          font-size: 24px;
          font-weight: 600;
          font-family: 'Courier New', monospace;
        }
      }
    }
  }
  
  .training-content {
    display: grid;
    grid-template-columns: 380px 1fr;
    gap: 20px;
  }
  
  .left-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .center-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .card {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    
    .card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 2px solid #f5f7fa;
      
      &.flex-between {
        justify-content: space-between;
      }
    }
  }
  
  .exercise-info-card {
    .exercise-detail {
      .exercise-name {
        font-size: 20px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 16px;
      }
      
      .exercise-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 20px;
        
        .el-tag {
          font-size: 14px;
          padding: 4px 12px;
          height: auto;
        }
      }
      
      .detail-section {
        margin-bottom: 16px;
        
        .section-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 15px;
          font-weight: 600;
          color: #606266;
          margin-bottom: 8px;
        }
        
        .section-content {
          font-size: 15px;
          color: #606266;
          line-height: 1.8;
          margin: 0;
        }
        
        &.caution-section {
          .caution-text {
            color: #f56c6c;
            background: #fef0f0;
            padding: 12px;
            border-radius: 6px;
            border-left: 4px solid #f56c6c;
          }
        }
      }
    }
  }
  
  .feedback-card {
    .feedback-content {
      .current-feedback {
        margin-bottom: 20px;
        
        .feedback-label {
          font-size: 15px;
          color: #909399;
          margin-bottom: 8px;
        }
        
        .feedback-value {
          font-size: 18px;
          font-weight: 600;
          padding: 16px;
          border-radius: 8px;
          text-align: center;
          
          &.feedback-waiting {
            background: #f5f7fa;
            color: #909399;
          }
          
          &.feedback-good {
            background: #f0f9eb;
            color: #67c23a;
          }
          
          &.feedback-warning {
            background: #fdf6ec;
            color: #e6a23c;
          }
          
          &.feedback-normal {
            background: #ecf5ff;
            color: #409eff;
          }
        }
      }
      
      .correction-section {
        .section-label {
          font-size: 15px;
          font-weight: 600;
          color: #606266;
          margin-bottom: 12px;
        }
        
        .empty-corrections {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 20px;
          background: #f0f9eb;
          border-radius: 8px;
          color: #67c23a;
          font-size: 15px;
        }
        
        .correction-list {
          list-style: none;
          padding: 0;
          margin: 0;
          
          .correction-item {
            display: flex;
            align-items: flex-start;
            gap: 8px;
            padding: 12px;
            background: #fdf6ec;
            border-radius: 6px;
            margin-bottom: 8px;
            font-size: 14px;
            color: #e6a23c;
            line-height: 1.6;
            
            &:last-child {
              margin-bottom: 0;
            }
          }
        }
      }
    }
  }
  
  .scores-card {
    .scores-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      
      .score-item {
        text-align: center;
        
        .score-circle {
          position: relative;
          width: 140px;
          height: 140px;
          margin: 0 auto 12px;
          
          .score-svg {
            width: 100%;
            height: 100%;
            transform: rotate(-90deg);
            
            .score-bg {
              fill: none;
              stroke: #f5f7fa;
              stroke-width: 8;
            }
            
            .score-progress {
              fill: none;
              stroke: var(--score-color, #67c23a);
              stroke-width: 8;
              stroke-linecap: round;
              stroke-dasharray: 339.292;
              stroke-dashoffset: 339.292;
              transition: stroke-dashoffset 0.5s ease, stroke 0.3s ease;
            }
          }
          
          .score-value {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -60%);
            font-size: 36px;
            font-weight: 700;
            color: var(--score-color, #67c23a);
            transition: color 0.3s ease;
          }
          
          .score-unit {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, 30%);
            font-size: 14px;
            color: #909399;
          }
        }
        
        .score-label {
          font-size: 16px;
          font-weight: 600;
          color: #606266;
        }
      }
    }
  }
  
  .chart-card {
    .chart-container {
      width: 100%;
      height: 300px;
    }
  }
  
  .control-buttons {
    display: flex;
    justify-content: center;
    gap: 24px;
    padding: 20px;
    
    .control-btn {
      min-width: 160px;
      height: 60px;
      font-size: 18px;
      font-weight: 600;
      border-radius: 12px;
      
      &.start-btn,
      &.resume-btn {
        background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
        border: none;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(103, 194, 58, 0.4);
        }
      }
      
      &.pause-btn {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        border: none;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(230, 162, 60, 0.4);
        }
      }
      
      &.end-btn {
        background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
        border: none;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(245, 108, 108, 0.4);
        }
        
        &:disabled {
          background: #c0c4cc;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
      }
    }
  }
  
  .end-confirm-content {
    text-align: center;
    padding: 20px 0;
    
    p {
      font-size: 16px;
      color: #606266;
      margin: 16px 0 8px;
    }
    
    .confirm-tip {
      font-size: 14px;
      color: #909399;
      margin: 0;
    }
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

@media (max-width: 1200px) {
  .training-page {
    .training-content {
      grid-template-columns: 1fr;
    }
  }
}
</style>
