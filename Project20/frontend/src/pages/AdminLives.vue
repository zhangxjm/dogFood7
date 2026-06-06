<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Edit, Delete, Search, VideoPlay } from '@element-plus/icons-vue'
import type { LiveRoom } from '@/api/lives'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const liveRooms = ref<LiveRoom[]>([
  { id: 1, title: '故宫文创专场直播', hostId: 1, hostName: '文创小姐姐', hostAvatar: '', cover: '', coverImage: '', viewerCount: 12500, likeCount: 50000, isLive: true, status: 'living', productIds: [], createdAt: '2024-01-01' },
  { id: 2, title: '瓷器茶具赏析', hostId: 2, hostName: '茶道大师', hostAvatar: '', cover: '', coverImage: '', viewerCount: 8300, likeCount: 30000, isLive: true, status: 'living', productIds: [], createdAt: '2024-01-01' },
  { id: 3, title: '丝绸产品推介会', hostId: 3, hostName: '丝绸专家', hostAvatar: '', cover: '', coverImage: '', viewerCount: 5600, likeCount: 20000, isLive: false, status: 'ended', productIds: [], createdAt: '2024-01-01' },
])

const loading = ref(false)
const keyword = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentLive = ref<Partial<LiveRoom>>({})

const handleAdd = () => {
  isEdit.value = false
  currentLive.value = {
    title: '',
    hostName: '',
    isLive: false,
    viewerCount: 0,
  }
  dialogVisible.value = true
}

const handleEdit = (live: LiveRoom) => {
  isEdit.value = true
  currentLive.value = { ...live }
  dialogVisible.value = true
}

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这个直播间吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    liveRooms.value = liveRooms.value.filter(l => l.id !== id)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const handleSave = () => {
  if (isEdit.value && currentLive.value.id) {
    const index = liveRooms.value.findIndex(l => l.id === currentLive.value.id)
    if (index > -1) {
      liveRooms.value[index] = { ...liveRooms.value[index], ...currentLive.value } as LiveRoom
    }
    ElMessage.success('修改成功')
  } else {
    const newLive = {
      ...currentLive.value,
      id: Math.max(...liveRooms.value.map(l => l.id)) + 1,
      hostAvatar: '',
      coverImage: '',
    } as LiveRoom
    liveRooms.value.push(newLive)
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
}

const formatViewerCount = (count: number) => {
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-3xl font-bold text-gray-800">直播管理</h1>
        <el-button
          type="primary"
          style="background-color: #C41E3A; border-color: #C41E3A;"
          @click="handleAdd"
        >
          <el-icon class="mr-1"><Plus /></el-icon>
          添加直播间
        </el-button>
      </div>

      <div class="bg-white rounded-lg shadow-md p-6">
        <div class="mb-4">
          <el-input
            v-model="keyword"
            placeholder="搜索直播间..."
            class="max-w-md"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>

        <el-table :data="liveRooms" v-loading="loading" stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="title" label="直播间标题" min-width="250" />
          <el-table-column prop="hostName" label="主播" width="150" />
          <el-table-column label="观看人数" width="120">
            <template #default="{ row }">
              {{ formatViewerCount(row.viewerCount) }}
            </template>
          </el-table-column>
          <el-table-column label="状态" width="120">
            <template #default="{ row }">
              <div class="flex items-center" v-if="row.isLive">
                <span class="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
                <span style="color: #C41E3A;">直播中</span>
              </div>
              <span v-else class="text-gray-500">未开播</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button
                size="small"
                type="success"
                @click="router.push(`/live/${row.id}`)"
              >
                <el-icon class="mr-1"><VideoPlay /></el-icon>
                查看
              </el-button>
              <el-button size="small" type="primary" @click="handleEdit(row)">
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button size="small" type="danger" @click="handleDelete(row.id)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑直播间' : '添加直播间'" width="600px">
        <el-form label-width="100px" class="mt-4">
          <el-form-item label="直播间标题">
            <el-input v-model="currentLive.title" placeholder="请输入直播间标题" />
          </el-form-item>
          <el-form-item label="主播名称">
            <el-input v-model="currentLive.hostName" placeholder="请输入主播名称" />
          </el-form-item>
          <el-form-item label="是否开播">
            <el-switch v-model="currentLive.isLive" />
          </el-form-item>
          <el-form-item label="观看人数">
            <el-input-number v-model="currentLive.viewerCount" :min="0" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            style="background-color: #C41E3A; border-color: #C41E3A;"
            @click="handleSave"
          >
            保存
          </el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>
