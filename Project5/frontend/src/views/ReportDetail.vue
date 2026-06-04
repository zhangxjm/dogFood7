<template>
  <div class="report-detail">
    <div class="page-header">
      <div>
        <h1 class="page-title">评估报告详情</h1>
        <p class="page-subtitle">报告编号：{{ reportId }} · 生成时间：{{ formatFullTime(reportData?.createdAt) }}</p>
      </div>
      <div class="action-buttons">
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回列表
        </el-button>
        <el-button type="primary" @click="printReport">
          <el-icon><Printer /></el-icon>
          打印报告
        </el-button>
        <el-button type="success" @click="exportReport">
          <el-icon><Download /></el-icon>
          导出报告
        </el-button>
      </div>
    </div>

    <div v-loading="loading" class="report-content">
      <div class="card">
        <div class="card-title flex-between">
          <span>基本信息</span>
          <el-tag :type="getScoreType(reportData?.totalScore)" effect="dark" size="large">
            {{ getScoreLevel(reportData?.totalScore) }}
          </el-tag>
        </div>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="用户姓名">
            {{ userInfo?.realName || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="训练动作">
            {{ getExerciseName(reportData?.exerciseId) }}
          </el-descriptions-item>
          <el-descriptions-item label="报告日期">
            {{ formatDate(reportData?.reportDate) }}
          </el-descriptions-item>
          <el-descriptions-item label="训练次数">
            {{ reportData?.trainingCount || '--' }} 次
          </el-descriptions-item>
          <el-descriptions-item label="总训练时长">
            {{ formatDuration(reportData?.totalDuration) }}
          </el-descriptions-item>
          <el-descriptions-item label="平均得分">
            {{ reportData?.avgScore || '--' }} 分
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">综合得分雷达图</div>
          <div class="chart-container">
            <div ref="radarChart" style="width: 100%; height: 350px;"></div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">综合得分概览</div>
          <div class="score-overview">
            <div class="total-score-display">
              <div class="score-circle">
                <span class="score-number">{{ reportData?.totalScore || '--' }}</span>
                <span class="score-unit">分</span>
              </div>
              <div class="score-level">{{ getScoreLevel(reportData?.totalScore) }}</div>
            </div>
            <div class="score-detail-list">
              <div class="score-detail-item">
                <span class="detail-label">动作准确度</span>
                <div class="detail-progress">
                  <el-progress
                    :percentage="reportData?.accuracyScore || 0"
                    :color="getScoreColor(reportData?.accuracyScore)"
                    :stroke-width="12"
                  />
                </div>
                <span class="detail-value">{{ reportData?.accuracyScore || '--' }}分</span>
              </div>
              <div class="score-detail-item">
                <span class="detail-label">动作完成度</span>
                <div class="detail-progress">
                  <el-progress
                    :percentage="reportData?.completenessScore || 0"
                    :color="getScoreColor(reportData?.completenessScore)"
                    :stroke-width="12"
                  />
                </div>
                <span class="detail-value">{{ reportData?.completenessScore || '--' }}分</span>
              </div>
              <div class="score-detail-item">
                <span class="detail-label">动作流畅度</span>
                <div class="detail-progress">
                  <el-progress
                    :percentage="reportData?.smoothnessScore || 0"
                    :color="getScoreColor(reportData?.smoothnessScore)"
                    :stroke-width="12"
                  />
                </div>
                <span class="detail-value">{{ reportData?.smoothnessScore || '--' }}分</span>
              </div>
              <div class="score-detail-item">
                <span class="detail-label">身体平衡度</span>
                <div class="detail-progress">
                  <el-progress
                    :percentage="reportData?.balanceScore || 0"
                    :color="getScoreColor(reportData?.balanceScore)"
                    :stroke-width="12"
                  />
                </div>
                <span class="detail-value">{{ reportData?.balanceScore || '--' }}分</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">得分趋势</div>
        <div class="chart-container">
          <div ref="trendChart" style="width: 100%; height: 300px;"></div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">
            <el-icon color="#67c23a"><CircleCheck /></el-icon>
            优势分析
          </div>
          <div class="analysis-content">
            <div v-if="reportData?.strengths && reportData.strengths.length > 0">
              <div
                v-for="(item, index) in reportData.strengths"
                :key="index"
                class="analysis-item"
              >
                <el-icon color="#67c23a"><CaretRight /></el-icon>
                <span>{{ item }}</span>
              </div>
            </div>
            <div v-else class="empty-tip">暂无优势分析数据</div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <el-icon color="#f56c6c"><Warning /></el-icon>
            不足分析
          </div>
          <div class="analysis-content">
            <div v-if="reportData?.weaknesses && reportData.weaknesses.length > 0">
              <div
                v-for="(item, index) in reportData.weaknesses"
                :key="index"
                class="analysis-item"
              >
                <el-icon color="#f56c6c"><CaretRight /></el-icon>
                <span>{{ item }}</span>
              </div>
            </div>
            <div v-else class="empty-tip">暂无不足分析数据</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <el-icon color="#409eff"><Idea /></el-icon>
          改进建议
        </div>
        <div class="analysis-content">
          <div v-if="reportData?.improvements && reportData.improvements.length > 0">
            <div
              v-for="(item, index) in reportData.improvements"
              :key="index"
              class="suggestion-item"
            >
              <el-tag type="primary" effect="light">{{ index + 1 }}</el-tag>
              <span>{{ item }}</span>
            </div>
          </div>
          <div v-else class="empty-tip">暂无改进建议数据</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">
            <el-icon color="#e6a23c"><Calendar /></el-icon>
            训练计划建议
          </div>
          <div class="plan-content">
            <div v-if="reportData?.trainingPlan">
              <el-descriptions :column="1" border size="small">
                <el-descriptions-item label="训练频率">
                  {{ reportData.trainingPlan.frequency || '--' }}
                </el-descriptions-item>
                <el-descriptions-item label="单次时长">
                  {{ reportData.trainingPlan.duration || '--' }}
                </el-descriptions-item>
                <el-descriptions-item label="推荐动作">
                  <div class="tag-list">
                    <el-tag
                      v-for="(ex, idx) in reportData.trainingPlan.recommendedExercises || []"
                      :key="idx"
                      type="warning"
                      effect="light"
                      style="margin-right: 8px; margin-bottom: 4px;"
                    >
                      {{ ex }}
                    </el-tag>
                  </div>
                </el-descriptions-item>
                <el-descriptions-item label="注意事项">
                  <span style="color: #606266;">{{ reportData.trainingPlan.notes || '--' }}</span>
                </el-descriptions-item>
              </el-descriptions>
            </div>
            <div v-else class="empty-tip">暂无训练计划建议数据</div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <el-icon color="#f56c6c"><FirstAidKit /></el-icon>
            医疗建议
          </div>
          <div class="medical-content">
            <div v-if="reportData?.medicalAdvice">
              <div class="medical-section">
                <h4 class="section-title">康复建议</h4>
                <p class="section-content">{{ reportData.medicalAdvice.rehabSuggestion || '--' }}</p>
              </div>
              <div class="medical-section">
                <h4 class="section-title">警告提示</h4>
                <el-alert
                  v-if="reportData.medicalAdvice.warnings && reportData.medicalAdvice.warnings.length > 0"
                  :title="reportData.medicalAdvice.warnings.join('；')"
                  type="warning"
                  :closable="false"
                  show-icon
                />
                <p v-else style="color: #909399;">暂无警告提示</p>
              </div>
              <div class="medical-section">
                <h4 class="section-title">就医建议</h4>
                <p class="section-content">{{ reportData.medicalAdvice.doctorAdvice || '--' }}</p>
              </div>
            </div>
            <div v-else class="empty-tip">暂无医疗建议数据</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">各维度详细分析</div>
        <div class="dimension-analysis">
          <el-collapse v-model="activeCollapse">
            <el-collapse-item title="动作准确度分析" name="accuracy">
              <div class="dimension-detail">
                <div class="dimension-score-info">
                  <span class="score-label">得分</span>
                  <span :class="['score-badge', getScoreClass(reportData?.accuracyScore)]">
                    {{ reportData?.accuracyScore || '--' }} 分
                  </span>
                </div>
                <p class="dimension-desc">
                  {{ reportData?.accuracyAnalysis || '动作准确度评估基于训练时关节角度、动作轨迹与标准动作的匹配程度。高分表示动作执行规范，关节活动角度符合医学要求。' }}
                </p>
                <div class="dimension-points">
                  <div class="point-item good" v-if="reportData?.accuracyGood && reportData.accuracyGood.length > 0">
                    <el-icon color="#67c23a"><CircleCheck /></el-icon>
                    <span>做得好的地方：{{ reportData.accuracyGood.join('、') }}</span>
                  </div>
                  <div class="point-item bad" v-if="reportData?.accuracyBad && reportData.accuracyBad.length > 0">
                    <el-icon color="#f56c6c"><Close /></el-icon>
                    <span>需要改进：{{ reportData.accuracyBad.join('、') }}</span>
                  </div>
                </div>
              </div>
            </el-collapse-item>

            <el-collapse-item title="动作完成度分析" name="completeness">
              <div class="dimension-detail">
                <div class="dimension-score-info">
                  <span class="score-label">得分</span>
                  <span :class="['score-badge', getScoreClass(reportData?.completenessScore)]">
                    {{ reportData?.completenessScore || '--' }} 分
                  </span>
                </div>
                <p class="dimension-desc">
                  {{ reportData?.completenessAnalysis || '动作完成度评估训练计划的执行情况，包括完成的动作组数、重复次数以及训练目标的达成程度。' }}
                </p>
              </div>
            </el-collapse-item>

            <el-collapse-item title="动作流畅度分析" name="smoothness">
              <div class="dimension-detail">
                <div class="dimension-score-info">
                  <span class="score-label">得分</span>
                  <span :class="['score-badge', getScoreClass(reportData?.smoothnessScore)]">
                    {{ reportData?.smoothnessScore || '--' }} 分
                  </span>
                </div>
                <p class="dimension-desc">
                  {{ reportData?.smoothnessAnalysis || '动作流畅度评估动作转换的连贯性、节奏稳定性以及运动过程中的停顿和抖动情况。' }}
                </p>
              </div>
            </el-collapse-item>

            <el-collapse-item title="身体平衡度分析" name="balance">
              <div class="dimension-detail">
                <div class="dimension-score-info">
                  <span class="score-label">得分</span>
                  <span :class="['score-badge', getScoreClass(reportData?.balanceScore)]">
                    {{ reportData?.balanceScore || '--' }} 分
                  </span>
                </div>
                <p class="dimension-desc">
                  {{ reportData?.balanceAnalysis || '身体平衡度评估训练过程中的身体姿态控制能力、重心转移能力以及躯干稳定性。' }}
                </p>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, Printer, Download, Calendar, CircleCheck, Warning,
  ReadingLamp, FirstAidKit, CaretRight, Close
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import { getReportDetail, getUserProgress } from '@/api/assessment'
import { getExerciseList } from '@/api/exercise'
import { useUserStore } from '@/store/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const reportId = computed(() => route.params.id || route.query.id)
const userInfo = computed(() => userStore.userInfo)

const loading = ref(true)
const reportData = ref(null)
const exercises = ref([])
const progressData = ref([])
const activeCollapse = ref(['accuracy'])
const radarChart = ref(null)
const trendChart = ref(null)
let radarChartInstance = null
let trendChartInstance = null

function formatDate(time) {
  return time ? dayjs(time).format('YYYY年MM月DD日') : '--'
}

function formatFullTime(time) {
  return time ? dayjs(time).format('YYYY年MM月DD日 HH:mm:ss') : '--'
}

function formatDuration(seconds) {
  if (!seconds) return '0分钟'
  const mins = Math.floor(seconds / 60)
  if (mins < 60) return `${mins}分钟`
  const hours = Math.floor(mins / 60)
  const remainMins = mins % 60
  return `${hours}小时${remainMins}分钟`
}

function getExerciseName(id) {
  if (!id) return '--'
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

function getScoreClass(score) {
  if (!score) return 'status-info'
  if (score >= 80) return 'status-success'
  if (score >= 60) return 'status-warning'
  return 'status-danger'
}

function goBack() {
  router.push('/reports')
}

function printReport() {
  ElMessage.info('打印功能开发中...')
}

function exportReport() {
  ElMessage.info('导出功能开发中...')
}

function initRadarChart() {
  if (!radarChart.value || !reportData.value) return

  radarChartInstance = echarts.init(radarChart.value)

  const option = {
    tooltip: {
      trigger: 'item'
    },
    radar: {
      indicator: [
        { name: '动作准确度', max: 100 },
        { name: '动作完成度', max: 100 },
        { name: '动作流畅度', max: 100 },
        { name: '身体平衡度', max: 100 }
      ],
      shape: 'polygon',
      splitNumber: 4,
      axisName: {
        color: '#303133',
        fontSize: 13
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: ['rgba(64, 158, 255, 0.05)', 'rgba(64, 158, 255, 0.1)']
        }
      }
    },
    series: [
      {
        name: '评估得分',
        type: 'radar',
        data: [
          {
            value: [
              reportData.value.accuracyScore || 0,
              reportData.value.completenessScore || 0,
              reportData.value.smoothnessScore || 0,
              reportData.value.balanceScore || 0
            ],
            name: '本次评估',
            areaStyle: {
              color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
                { offset: 0, color: 'rgba(64, 158, 255, 0.7)' },
                { offset: 1, color: 'rgba(64, 158, 255, 0.2)' }
              ])
            },
            lineStyle: {
              color: '#409eff',
              width: 2
            },
            itemStyle: {
              color: '#409eff'
            }
          }
        ]
      }
    ]
  }

  radarChartInstance.setOption(option)
}

function initTrendChart() {
  if (!trendChart.value) return

  trendChartInstance = echarts.init(trendChart.value)

  const dates = progressData.value.map(item => formatDate(item.reportDate))
  const scores = progressData.value.map(item => item.totalScore || 0)

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>综合得分: {c}分'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates.length > 0 ? dates : ['暂无数据'],
      axisLabel: {
        rotate: 30,
        fontSize: 11
      }
    },
    yAxis: {
      type: 'value',
      max: 100,
      min: 0,
      name: '得分',
      axisLabel: {
        formatter: '{value}分'
      }
    },
    series: [
      {
        name: '综合得分',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data: scores.length > 0 ? scores : [0],
        lineStyle: {
          color: '#409eff',
          width: 3
        },
        itemStyle: {
          color: '#409eff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.4)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        },
        markPoint: {
          data: [
            { type: 'max', name: '最高分' },
            { type: 'min', name: '最低分' }
          ]
        },
        markLine: {
          data: [
            { type: 'average', name: '平均分' }
          ]
        }
      }
    ]
  }

  trendChartInstance.setOption(option)
}

async function fetchData() {
  if (!reportId.value) {
    ElMessage.error('报告ID不存在')
    return
  }

  loading.value = true
  try {
    const [reportDetailData, exercisesData, progress] = await Promise.all([
      getReportDetail(reportId.value),
      getExerciseList({}),
      getUserProgress(userInfo.value.id).catch(() => [])
    ])

    reportData.value = reportDetailData
    exercises.value = exercisesData
    progressData.value = progress.records || progress || []

    await nextTick()
    initRadarChart()
    initTrendChart()
  } catch (e) {
    console.error('Failed to fetch report detail:', e)
    ElMessage.error('获取报告详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchData()

  window.addEventListener('resize', () => {
    radarChartInstance?.resize()
    trendChartInstance?.resize()
  })
})

watch(reportId, () => {
  fetchData()
})
</script>

<style scoped lang="scss">
.report-detail {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid #ebeef5;

    .page-subtitle {
      margin: 8px 0 0;
      color: #909399;
      font-size: 13px;
    }

    .action-buttons {
      display: flex;
      gap: 12px;
    }
  }

  .chart-container {
    min-height: 300px;
  }

  .score-overview {
    display: flex;
    gap: 30px;
    align-items: flex-start;

    .total-score-display {
      text-align: center;
      padding-top: 20px;

      .score-circle {
        width: 140px;
        height: 140px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: #fff;
        margin: 0 auto 12px;
        box-shadow: 0 8px 24px rgba(102, 126, 234, 0.3);

        .score-number {
          font-size: 48px;
          font-weight: bold;
          line-height: 1;
        }

        .score-unit {
          font-size: 16px;
          margin-top: 4px;
        }
      }

      .score-level {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }
    }

    .score-detail-list {
      flex: 1;

      .score-detail-item {
        display: flex;
        align-items: center;
        margin-bottom: 16px;

        &:last-child {
          margin-bottom: 0;
        }

        .detail-label {
          width: 90px;
          font-size: 13px;
          color: #606266;
        }

        .detail-progress {
          flex: 1;
          margin: 0 16px;
        }

        .detail-value {
          width: 60px;
          text-align: right;
          font-weight: 600;
          color: #303133;
        }
      }
    }
  }

  .analysis-content {
    .analysis-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 10px 0;
      border-bottom: 1px dashed #ebeef5;
      line-height: 1.6;

      &:last-child {
        border-bottom: none;
      }
    }

    .suggestion-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px dashed #ebeef5;
      line-height: 1.6;

      &:last-child {
        border-bottom: none;
      }

      .el-tag {
        flex-shrink: 0;
      }
    }

    .empty-tip {
      text-align: center;
      padding: 30px;
      color: #909399;
    }
  }

  .plan-content, .medical-content {
    .empty-tip {
      text-align: center;
      padding: 30px;
      color: #909399;
    }

    .tag-list {
      display: flex;
      flex-wrap: wrap;
    }
  }

  .medical-content {
    .medical-section {
      margin-bottom: 20px;

      &:last-child {
        margin-bottom: 0;
      }

      .section-title {
        font-size: 14px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 8px;
      }

      .section-content {
        color: #606266;
        line-height: 1.6;
        margin: 0;
      }
    }
  }

  .dimension-analysis {
    .dimension-detail {
      padding: 10px 0;

      .dimension-score-info {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;

        .score-label {
          font-weight: 500;
          color: #303133;
        }
      }

      .dimension-desc {
        color: #606266;
        line-height: 1.6;
        margin-bottom: 16px;
        padding: 12px 16px;
        background: #f5f7fa;
        border-radius: 6px;
      }

      .dimension-points {
        .point-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 8px 0;
          color: #606266;
          line-height: 1.6;

          &.good {
            color: #67c23a;
          }

          &.bad {
            color: #f56c6c;
          }
        }
      }
    }
  }

  .score-badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 500;
  }
}
</style>
