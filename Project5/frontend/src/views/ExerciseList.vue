<template>
  <div class="exercise-list">
    <div class="page-header">
      <h1 class="page-title">训练动作</h1>
      <div class="filter-bar">
        <el-select
          v-model="selectedCategory"
          placeholder="选择分类"
          clearable
          style="width: 150px; margin-right: 12px;"
          @change="fetchExercises"
        >
          <el-option
            v-for="cat in categories"
            :key="cat"
            :label="cat"
            :value="cat"
          />
        </el-select>
        <el-input
          v-model="searchKeyword"
          placeholder="搜索动作名称"
          style="width: 200px;"
          clearable
          :prefix-icon="Search"
        />
      </div>
    </div>

    <div v-loading="loading" class="exercise-grid">
      <div
        v-for="exercise in filteredExercises"
        :key="exercise.id"
        class="exercise-card"
      >
        <div class="exercise-header">
          <div class="exercise-icon" :style="{ background: getCategoryColor(exercise.category) }">
            <el-icon :size="28">{{ getCategoryIcon(exercise.category) }}</el-icon>
          </div>
          <el-tag :type="getDifficultyType(exercise.difficultyLevel)" effect="light">
            {{ getDifficultyText(exercise.difficultyLevel) }}
          </el-tag>
        </div>
        
        <h3 class="exercise-name">{{ exercise.name }}</h3>
        <p class="exercise-desc">{{ exercise.description }}</p>
        
        <div class="exercise-info">
          <div class="info-item">
            <el-icon><Timer /></el-icon>
            <span>{{ exercise.estimatedDuration / 60 }}分钟</span>
          </div>
          <div class="info-item">
            <el-icon><Flame /></el-icon>
            <span>{{ exercise.caloriesBurned }}卡</span>
          </div>
        </div>
        
        <div class="exercise-tags">
          <el-tag size="small" type="info">{{ exercise.category }}</el-tag>
        </div>
        
        <div class="exercise-footer">
          <el-button type="primary" @click="handleStartTraining(exercise)">
            <el-icon><VideoPlay /></el-icon>
            开始训练
          </el-button>
          <el-button @click="showDetail(exercise)">查看详情</el-button>
        </div>
      </div>
    </div>

    <el-dialog v-model="detailVisible" title="动作详情" width="600px">
      <div v-if="currentExercise" class="exercise-detail">
        <h2>{{ currentExercise.name }}</h2>
        <div class="detail-tags">
          <el-tag :type="getDifficultyType(currentExercise.difficultyLevel)">
            {{ getDifficultyText(currentExercise.difficultyLevel) }}
          </el-tag>
          <el-tag type="info">{{ currentExercise.category }}</el-tag>
          <el-tag type="warning">预计 {{ currentExercise.estimatedDuration / 60 }} 分钟</el-tag>
          <el-tag type="danger">消耗 {{ currentExercise.caloriesBurned }} 卡</el-tag>
        </div>
        
        <el-descriptions :column="1" border class="detail-desc">
          <el-descriptions-item label="动作描述">
            {{ currentExercise.description }}
          </el-descriptions-item>
          <el-descriptions-item label="目标肌群">
            {{ currentExercise.targetMuscles }}
          </el-descriptions-item>
          <el-descriptions-item label="适用人群">
            {{ currentExercise.suitableFor }}
          </el-descriptions-item>
          <el-descriptions-item label="注意事项">
            <span style="color: #f56c6c;">{{ currentExercise.caution }}</span>
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-footer">
          <el-button type="primary" size="large" @click="handleStartTraining(currentExercise)">
            <el-icon><VideoPlay /></el-icon>
            立即开始训练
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
import { Search } from '@element-plus/icons-vue'
import { getCategories, getExerciseList } from '@/api/exercise'
import { startTraining as startTrainingApi } from '@/api/training'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const categories = ref([])
const exercises = ref([])
const selectedCategory = ref('')
const searchKeyword = ref('')
const detailVisible = ref(false)
const currentExercise = ref(null)

const filteredExercises = computed(() => {
  if (!searchKeyword.value) return exercises.value
  return exercises.value.filter(e => 
    e.name.includes(searchKeyword.value) ||
    e.description.includes(searchKeyword.value)
  )
})

function getCategoryColor(category) {
  const colors = {
    '上肢训练': 'linear-gradient(135deg, #667eea, #764ba2)',
    '下肢训练': 'linear-gradient(135deg, #11998e, #38ef7d)',
    '平衡训练': 'linear-gradient(135deg, #f093fb, #f5576c)',
    '柔韧训练': 'linear-gradient(135deg, #4facfe, #00f2fe)',
    '呼吸训练': 'linear-gradient(135deg, #fa709a, #fee140)',
    '脊柱训练': 'linear-gradient(135deg, #30cfd0, #330867)'
  }
  return colors[category] || 'linear-gradient(135deg, #667eea, #764ba2)'
}

function getCategoryIcon(category) {
  const icons = {
    '上肢训练': 'Arm',
    '下肢训练': 'Foot',
    '平衡训练': 'Compass',
    '柔韧训练': 'MagicStick',
    '呼吸训练': 'Wind',
    '脊柱训练': 'Cpu'
  }
  return icons[category] || 'VideoPlay'
}

function getDifficultyType(level) {
  const types = ['', 'success', 'warning', 'danger']
  return types[level] || 'info'
}

function getDifficultyText(level) {
  const texts = ['', '初级', '中级', '高级']
  return texts[level] || '未知'
}

function showDetail(exercise) {
  currentExercise.value = exercise
  detailVisible.value = true
}

async function handleStartTraining(exercise) {
  try {
    const session = await startTrainingApi({
      userId: userStore.userInfo.id,
      exerciseId: exercise.id
    })
    ElMessage.success('训练会话已创建')
    router.push(`/training/${exercise.id}?sessionId=${session.id}`)
  } catch (e) {
    console.error('Failed to start training:', e)
  }
}

async function fetchData() {
  loading.value = true
  try {
    const [cats, exs] = await Promise.all([
      getCategories(),
      getExerciseList({ category: selectedCategory.value })
    ])
    categories.value = cats
    exercises.value = exs
  } catch (e) {
    console.error('Failed to fetch exercises:', e)
  } finally {
    loading.value = false
  }
}

function fetchExercises() {
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.exercise-list {
  .filter-bar {
    display: flex;
    align-items: center;
  }
  
  .exercise-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 20px;
  }
  
  .exercise-card {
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
  
  .exercise-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
    
    .exercise-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
    }
  }
  
  .exercise-name {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 12px;
  }
  
  .exercise-desc {
    font-size: 13px;
    color: #606266;
    margin: 0 0 16px;
    line-height: 1.6;
    height: 40px;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  
  .exercise-info {
    display: flex;
    gap: 20px;
    margin-bottom: 16px;
    
    .info-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #909399;
    }
  }
  
  .exercise-tags {
    margin-bottom: 16px;
  }
  
  .exercise-footer {
    display: flex;
    gap: 12px;
    
    .el-button {
      flex: 1;
    }
  }
  
  .exercise-detail {
    .detail-tags {
      display: flex;
      gap: 8px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    
    .detail-desc {
      margin-bottom: 20px;
    }
    
    .detail-footer {
      text-align: center;
      padding-top: 20px;
      border-top: 1px solid #ebeef5;
    }
  }
}
</style>
