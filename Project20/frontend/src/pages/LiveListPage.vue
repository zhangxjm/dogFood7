<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { VideoPlay, View, Star } from '@element-plus/icons-vue'
import { liveRooms, liveCategories, liveRoomsWithProducts } from '@/mock/liveRooms'
import type { LiveRoom } from '@/api/lives'

const router = useRouter()

const activeCategory = ref('all')

const filteredLiveRooms = computed(() => {
  if (activeCategory.value === 'all') {
    return liveRoomsWithProducts
  }
  return liveRoomsWithProducts.filter(room => room.category === activeCategory.value)
})

function getStatusText(status: LiveRoom['status']) {
  const map = {
    living: '直播中',
    pending: '未开始',
    ended: '已结束',
  }
  return map[status]
}

function getStatusClass(status: LiveRoom['status']) {
  const map = {
    living: 'animate-pulse',
    pending: '',
    ended: 'bg-gray-500',
  }
  return map[status]
}

function goToLiveRoom(room: LiveRoom) {
  router.push(`/live/${room.id}`)
}

function formatCount(count: number) {
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div class="py-8 mb-6" style="background: linear-gradient(90deg, #C41E3A 0%, #8B1830 100%);">
      <div class="container mx-auto px-4">
        <div class="flex items-center gap-3 mb-4">
          <el-icon :size="32" class="text-white"><VideoPlay /></el-icon>
          <h1 class="text-3xl font-bold text-white">中华文化直播</h1>
        </div>
        <p class="text-white/80">探索传统文化之美，感受非遗工艺魅力</p>
      </div>
    </div>

    <div class="container mx-auto px-4">
      <div class="flex gap-2 mb-6 flex-wrap">
        <el-button
          v-for="category in liveCategories"
          :key="category.id"
          :type="activeCategory === category.id ? 'primary' : 'default'"
          size="large"
          round
          :style="activeCategory === category.id ? 'background-color: #C41E3A; border-color: #C41E3A;' : ''"
          @click="activeCategory = category.id"
        >
          {{ category.name }}
        </el-button>
      </div>

      <div
        v-if="filteredLiveRooms.length > 0"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <el-card
          v-for="room in filteredLiveRooms"
          :key="room.id"
          class="live-room-card cursor-pointer overflow-hidden group"
          shadow="hover"
          @click="goToLiveRoom(room)"
        >
          <div class="relative">
            <el-image
              :src="room.coverImage || room.cover"
              :alt="room.title"
              fit="cover"
              class="w-full h-48 group-hover:scale-105 transition-transform duration-300"
            />

            <div
              class="absolute top-3 left-3 px-2 py-1 rounded text-white text-xs font-medium flex items-center gap-1"
              :class="getStatusClass(room.status)"
              style="background-color: #C41E3A;"
            >
              <span
                v-if="room.status === 'living'"
                class="w-2 h-2 bg-white rounded-full"
              />
              {{ getStatusText(room.status) }}
            </div>

            <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-sm">
              <div class="flex items-center gap-1 bg-black/40 px-2 py-1 rounded">
                <el-icon :size="14"><View /></el-icon>
                <span>{{ formatCount(room.viewerCount) }}</span>
              </div>
              <div class="flex items-center gap-1 bg-black/40 px-2 py-1 rounded">
                <el-icon :size="14" class="text-red-400"><Star /></el-icon>
                <span>{{ formatCount(room.likeCount) }}</span>
              </div>
            </div>
          </div>

          <div class="p-4">
            <h3 class="font-bold text-gray-800 mb-3 line-clamp-2 min-h-[48px]">
              {{ room.title }}
            </h3>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <el-avatar :src="room.hostAvatar" :size="28" />
                <span class="text-gray-600 text-sm">{{ room.hostName }}</span>
              </div>
              <el-tag
                size="small"
                style="background-color: rgba(212, 175, 55, 0.2); color: #D4AF37; border-color: rgba(212, 175, 55, 0.5);"
              >
                {{ (room as any).products?.length || 0 }}件好物
              </el-tag>
            </div>
          </div>
        </el-card>
      </div>

      <el-empty
        v-else
        description="暂无该分类的直播间"
        class="py-20"
      />
    </div>
  </div>
</template>

<style scoped>
.live-room-card :deep(.el-card__body) {
  padding: 0;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
