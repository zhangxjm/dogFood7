<template>
  <div class="health-data">
    <div class="page-header">
      <h1 class="page-title">健康数据管理</h1>
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        记录健康数据
      </el-button>
    </div>

    <div v-loading="loading" class="grid-2 mb-20">
      <div class="card">
        <div class="card-title">健康概览</div>
        <div v-if="latestHealth" class="health-overview">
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
              <div class="health-value" :class="getBloodPressureClass(latestHealth)">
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
              <div class="health-value" :class="getBmiClass(latestHealth.bmi)">
                {{ latestHealth.bmi || '--' }}
              </div>
            </div>
          </div>
          <div class="health-note">
            <el-icon color="#e6a23c"><InfoFilled /></el-icon>
            <span>最近记录时间：{{ formatDate(latestHealth.recordDate) }}</span>
          </div>
        </div>
        <div v-else class="empty-container">
          <el-icon class="empty-icon"><Cherry /></el-icon>
          <p>暂无健康数据</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">健康警告</div>
        <div v-if="warnings.length > 0" class="warning-list">
          <div v-for="(warning, index) in warnings" :key="index" class="warning-item">
            <el-icon color="#f56c6c"><WarningFilled /></el-icon>
            <span>{{ warning }}</span>
          </div>
        </div>
        <div v-else class="empty-container">
          <el-icon class="empty-icon" color="#67c23a"><CircleCheckFilled /></el-icon>
          <p>您的健康指标一切正常</p>
        </div>
      </div>
    </div>

    <div class="card mb-20">
      <div class="card-title flex-between">
        <span>健康趋势图表</span>
        <el-select v-model="chartType" style="width: 150px;" @change="updateChart">
          <el-option label="心率趋势" value="heartRate" />
          <el-option label="血压趋势" value="bloodPressure" />
          <el-option label="血氧趋势" value="bloodOxygen" />
          <el-option label="体重趋势" value="weight" />
          <el-option label="BMI趋势" value="bmi" />
        </el-select>
      </div>
      <div class="chart-container">
        <div ref="healthChart" style="width: 100%; height: 350px;"></div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">历史健康数据</div>
      <el-table :data="healthList" border stripe>
        <el-table-column prop="recordDate" label="记录日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.recordDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="heartRate" label="心率" width="100">
          <template #default="{ row }">
            <span :class="getHealthClass('heartRate', row.heartRate)">
              {{ row.heartRate || '--' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="血压" width="130">
          <template #default="{ row }">
            <span :class="getBloodPressureClass(row)">
              {{ row.bloodPressureHigh || '--' }}/{{ row.bloodPressureLow || '--' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="bloodOxygen" label="血氧" width="100">
          <template #default="{ row }">
            <span :class="getHealthClass('bloodOxygen', row.bloodOxygen)">
              {{ row.bloodOxygen || '--' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="weight" label="体重(kg)" width="100" />
        <el-table-column prop="height" label="身高(cm)" width="100" />
        <el-table-column prop="bmi" label="BMI" width="100">
          <template #default="{ row }">
            <span :class="getBmiClass(row.bmi)">
              {{ row.bmi || '--' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="painLevel" label="疼痛程度" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.painLevel" :type="getPainType(row.painLevel)">
              {{ getPainText(row.painLevel) }}
            </el-tag>
            <span v-else>--</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="150" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="danger" link @click="handleDelete(row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="addDialogVisible" title="记录健康数据" width="600px">
      <el-form
        ref="healthFormRef"
        :model="healthForm"
        :rules="healthRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="心率" prop="heartRate">
              <el-input v-model.number="healthForm.heartRate" placeholder="请输入心率" suffix="次/分" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="血压(高压)" prop="bloodPressureHigh">
              <el-input v-model.number="healthForm.bloodPressureHigh" placeholder="收缩压" suffix="mmHg" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="血压(低压)" prop="bloodPressureLow">
              <el-input v-model.number="healthForm.bloodPressureLow" placeholder="舒张压" suffix="mmHg" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="血氧" prop="bloodOxygen">
              <el-input v-model.number="healthForm.bloodOxygen" placeholder="请输入血氧" suffix="%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="体重" prop="weight">
              <el-input v-model.number="healthForm.weight" placeholder="请输入体重" suffix="kg" @input="calculateBmi" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身高" prop="height">
              <el-input v-model.number="healthForm.height" placeholder="请输入身高" suffix="cm" @input="calculateBmi" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="BMI">
              <el-input v-model="healthForm.bmi" disabled placeholder="自动计算" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="疼痛程度" prop="painLevel">
              <el-select v-model="healthForm.painLevel" placeholder="请选择">
                <el-option :value="0" label="无痛" />
                <el-option :value="1" label="轻微" />
                <el-option :value="2" label="中度" />
                <el-option :value="3" label="重度" />
                <el-option :value="4" label="剧烈" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="healthForm.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          提交
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Cherry, InfoFilled, WarningFilled, CircleCheckFilled } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import { getHealthData, addHealthData, getLatestHealthData, deleteHealthData } from '@/api/health'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const loading = ref(true)
const submitting = ref(false)
const addDialogVisible = ref(false)
const healthFormRef = ref(null)
const healthChart = ref(null)
const chartType = ref('heartRate')
let chartInstance = null

const healthList = ref([])
const latestHealth = ref(null)

const healthForm = reactive({
  heartRate: null,
  bloodPressureHigh: null,
  bloodPressureLow: null,
  bloodOxygen: null,
  weight: null,
  height: null,
  bmi: null,
  painLevel: null,
  remark: ''
})

const healthRules = {
  heartRate: [{ required: true, message: '请输入心率', trigger: 'blur' }],
  bloodPressureHigh: [{ required: true, message: '请输入高压', trigger: 'blur' }],
  bloodPressureLow: [{ required: true, message: '请输入低压', trigger: 'blur' }],
  bloodOxygen: [{ required: true, message: '请输入血氧', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入体重', trigger: 'blur' }],
  height: [{ required: true, message: '请输入身高', trigger: 'blur' }],
  painLevel: [{ required: true, message: '请选择疼痛程度', trigger: 'change' }]
}

const warnings = computed(() => {
  const list = []
  if (!latestHealth.value) return list
  
  if (latestHealth.value.heartRate) {
    if (latestHealth.value.heartRate < 60) {
      list.push(`心率过低：${latestHealth.value.heartRate}次/分，正常范围60-100次/分`)
    } else if (latestHealth.value.heartRate > 100) {
      list.push(`心率过高：${latestHealth.value.heartRate}次/分，正常范围60-100次/分`)
    }
  }
  
  if (latestHealth.value.bloodPressureHigh && latestHealth.value.bloodPressureLow) {
    if (latestHealth.value.bloodPressureHigh > 140 || latestHealth.value.bloodPressureLow > 90) {
      list.push(`血压偏高：${latestHealth.value.bloodPressureHigh}/${latestHealth.value.bloodPressureLow}mmHg`)
    } else if (latestHealth.value.bloodPressureHigh < 90 || latestHealth.value.bloodPressureLow < 60) {
      list.push(`血压偏低：${latestHealth.value.bloodPressureHigh}/${latestHealth.value.bloodPressureLow}mmHg`)
    }
  }
  
  if (latestHealth.value.bloodOxygen && latestHealth.value.bloodOxygen < 95) {
    list.push(`血氧偏低：${latestHealth.value.bloodOxygen}%，正常范围应≥95%`)
  }
  
  if (latestHealth.value.bmi) {
    if (latestHealth.value.bmi < 18.5) {
      list.push(`BMI过低：${latestHealth.value.bmi}，体重偏轻`)
    } else if (latestHealth.value.bmi >= 28) {
      list.push(`BMI过高：${latestHealth.value.bmi}，体重过重`)
    }
  }
  
  return list
})

function formatDate(date) {
  return dayjs(date).format('YYYY-MM-DD')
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

function getBloodPressureClass(data) {
  if (!data.bloodPressureHigh || !data.bloodPressureLow) return ''
  if (data.bloodPressureHigh > 140 || data.bloodPressureLow > 90) return 'text-danger'
  if (data.bloodPressureHigh < 90 || data.bloodPressureLow < 60) return 'text-warning'
  return 'text-success'
}

function getBmiClass(bmi) {
  if (!bmi) return ''
  if (bmi < 18.5) return 'text-warning'
  if (bmi >= 28) return 'text-danger'
  return 'text-success'
}

function getPainType(level) {
  const types = ['success', 'info', 'warning', 'danger', 'danger']
  return types[level] || 'info'
}

function getPainText(level) {
  const texts = ['无痛', '轻微', '中度', '重度', '剧烈']
  return texts[level] || '未知'
}

function calculateBmi() {
  if (healthForm.weight && healthForm.height) {
    const heightInM = healthForm.height / 100
    const bmi = (healthForm.weight / (heightInM * heightInM)).toFixed(1)
    healthForm.bmi = parseFloat(bmi)
  } else {
    healthForm.bmi = null
  }
}

function showAddDialog() {
  resetForm()
  addDialogVisible.value = true
}

function resetForm() {
  healthForm.heartRate = null
  healthForm.bloodPressureHigh = null
  healthForm.bloodPressureLow = null
  healthForm.bloodOxygen = null
  healthForm.weight = null
  healthForm.height = null
  healthForm.bmi = null
  healthForm.painLevel = null
  healthForm.remark = ''
  healthFormRef.value?.resetFields()
}

async function handleSubmit() {
  if (!healthFormRef.value) return
  
  try {
    await healthFormRef.value.validate()
    submitting.value = true
    
    await addHealthData({
      userId: userStore.userInfo.id,
      ...healthForm
    })
    
    ElMessage.success('健康数据记录成功')
    addDialogVisible.value = false
    fetchData()
  } catch (e) {
    console.error('Failed to add health data:', e)
  } finally {
    submitting.value = false
  }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定要删除这条健康数据吗？', '提示', {
      type: 'warning'
    })
    
    await deleteHealthData(id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (e) {
    if (e !== 'cancel') {
      console.error('Failed to delete health data:', e)
    }
  }
}

function initChart() {
  if (!healthChart.value) return
  
  if (chartInstance) {
    chartInstance.dispose()
  }
  
  chartInstance = echarts.init(healthChart.value)
  updateChart()
}

function updateChart() {
  if (!chartInstance || !healthList.value.length) return
  
  const sortedData = [...healthList.value].sort((a, b) => 
    new Date(a.recordDate) - new Date(b.recordDate)
  )
  
  const dates = sortedData.map(d => formatDate(d.recordDate).slice(5))
  
  let series = []
  let legend = { data: [] }
  
  switch (chartType.value) {
    case 'heartRate':
      legend.data = ['心率']
      series = [{
        name: '心率',
        type: 'line',
        smooth: true,
        data: sortedData.map(d => d.heartRate),
        itemStyle: { color: '#f56c6c' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 108, 108, 0.4)' },
            { offset: 1, color: 'rgba(245, 108, 108, 0.05)' }
          ])
        },
        markLine: {
          silent: true,
          data: [
            { yAxis: 60, lineStyle: { color: '#e6a23c', type: 'dashed' } },
            { yAxis: 100, lineStyle: { color: '#e6a23c', type: 'dashed' } }
          ]
        }
      }]
      break
      
    case 'bloodPressure':
      legend.data = ['高压', '低压']
      series = [
        {
          name: '高压',
          type: 'line',
          smooth: true,
          data: sortedData.map(d => d.bloodPressureHigh),
          itemStyle: { color: '#f56c6c' },
          markLine: {
            silent: true,
            data: [
              { yAxis: 140, lineStyle: { color: '#f56c6c', type: 'dashed' } },
              { yAxis: 90, lineStyle: { color: '#e6a23c', type: 'dashed' } }
            ]
          }
        },
        {
          name: '低压',
          type: 'line',
          smooth: true,
          data: sortedData.map(d => d.bloodPressureLow),
          itemStyle: { color: '#409eff' },
          markLine: {
            silent: true,
            data: [
              { yAxis: 90, lineStyle: { color: '#f56c6c', type: 'dashed' } },
              { yAxis: 60, lineStyle: { color: '#e6a23c', type: 'dashed' } }
            ]
          }
        }
      ]
      break
      
    case 'bloodOxygen':
      legend.data = ['血氧']
      series = [{
        name: '血氧',
        type: 'line',
        smooth: true,
        data: sortedData.map(d => d.bloodOxygen),
        itemStyle: { color: '#67c23a' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.4)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.05)' }
          ])
        },
        markLine: {
          silent: true,
          data: [
            { yAxis: 95, lineStyle: { color: '#e6a23c', type: 'dashed' } }
          ]
        }
      }]
      break
      
    case 'weight':
      legend.data = ['体重']
      series = [{
        name: '体重',
        type: 'line',
        smooth: true,
        data: sortedData.map(d => d.weight),
        itemStyle: { color: '#e6a23c' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.4)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.05)' }
          ])
        }
      }]
      break
      
    case 'bmi':
      legend.data = ['BMI']
      series = [{
        name: 'BMI',
        type: 'line',
        smooth: true,
        data: sortedData.map(d => d.bmi),
        itemStyle: { color: '#909399' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(144, 147, 153, 0.4)' },
            { offset: 1, color: 'rgba(144, 147, 153, 0.05)' }
          ])
        },
        markArea: {
          silent: true,
          itemStyle: {
            opacity: 0.1
          },
          data: [
            [
              { yAxis: 18.5, itemStyle: { color: '#e6a23c' } },
              { yAxis: 'min', itemStyle: { color: '#e6a23c' } }
            ],
            [
              { yAxis: 28, itemStyle: { color: '#f56c6c' } },
              { yAxis: 'max', itemStyle: { color: '#f56c6c' } }
            ]
          ]
        }
      }]
      break
  }
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend,
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates
    },
    yAxis: {
      type: 'value'
    },
    series
  }
  
  chartInstance.setOption(option)
}

async function fetchData() {
  loading.value = true
  try {
    const [list, latest] = await Promise.all([
      getHealthData({ userId: userStore.userInfo.id }),
      getLatestHealthData(userStore.userInfo.id)
    ])
    
    healthList.value = list
    latestHealth.value = latest
    
    await nextTick()
    initChart()
  } catch (e) {
    console.error('Failed to fetch health data:', e)
  } finally {
    loading.value = false
  }
}

watch(chartType, () => {
  updateChart()
})

onMounted(() => {
  fetchData()
  
  window.addEventListener('resize', () => {
    chartInstance?.resize()
  })
})
</script>

<style scoped lang="scss">
.health-data {
  .health-overview {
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
  
  .warning-list {
    .warning-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 12px 16px;
      background: #fef0f0;
      border-radius: 6px;
      margin-bottom: 10px;
      font-size: 14px;
      color: #f56c6c;
      
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
  
  .chart-container {
    min-height: 350px;
  }
}
</style>
