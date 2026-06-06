<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  View,
  Star,
  ChatDotRound,
  ShoppingCart,
  ArrowLeft,
  User,
  Present,
  Message,
  VideoPlay,
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { liveRoomsWithProducts } from '@/mock/liveRooms'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import type { Product } from '@/api/products'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const userStore = useUserStore()

const roomId = computed(() => Number(route.params.id))
const room = computed(() => {
  return liveRoomsWithProducts.find(r => r.id === roomId.value)
})

const viewerCount = ref(0)
const likeCount = ref(0)
const isLiked = ref(false)
const showLikeAnimation = ref(false)
const danmakuInput = ref('')
const chatInput = ref('')
const activePanel = ref<'chat' | 'products'>('chat')
const danmakuContainer = ref<HTMLElement | null>(null)
const chatContainer = ref<HTMLElement | null>(null)

interface DanmakuMessage {
  id: number
  user: string
  content: string
  color: string
  timestamp: number
}

interface ChatMessage {
  id: number
  user: string
  avatar: string
  content: string
  timestamp: number
  type: 'user' | 'system'
}

const danmakuMessages = ref<DanmakuMessage[]>([])
const chatMessages = ref<ChatMessage[]>([])
const floatingLikes = ref<{ id: number; x: number; y: number }[]>([])

const mockDanmakuContents = [
  '主播好棒！',
  '这个太好看了',
  '多少钱呀',
  '已下单！',
  '质量怎么样',
  '主播讲解得太详细了',
  '支持传统文化',
  '太美了吧',
  '想要想要',
  '还有库存吗',
  '发货快吗',
  '包邮吗',
  '第一次来，关注了',
  '老粉报道',
  '这个工艺真厉害',
  '给主播点赞',
]

const mockUsers = ['小明', '茶客', '收藏家', '玉友', '绣娘', '陶瓷爱好者', '文人雅士', '古风控']
const mockColors = ['#FFFFFF', '#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD']

function formatCount(count: number) {
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}

function generateMockDanmaku(): DanmakuMessage {
  return {
    id: Date.now() + Math.random(),
    user: mockUsers[Math.floor(Math.random() * mockUsers.length)],
    content: mockDanmakuContents[Math.floor(Math.random() * mockDanmakuContents.length)],
    color: mockColors[Math.floor(Math.random() * mockColors.length)],
    timestamp: Date.now(),
  }
}

function addDanmaku(message: DanmakuMessage) {
  danmakuMessages.value.push(message)
  if (danmakuMessages.value.length > 50) {
    danmakuMessages.value.shift()
  }
  nextTick(() => {
    if (danmakuContainer.value) {
      danmakuContainer.value.scrollTop = danmakuContainer.value.scrollHeight
    }
  })
}

function addChatMessage(message: ChatMessage) {
  chatMessages.value.push(message)
  if (chatMessages.value.length > 100) {
    chatMessages.value.shift()
  }
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

function sendDanmaku() {
  if (!danmakuInput.value.trim()) return

  const message: DanmakuMessage = {
    id: Date.now(),
    user: userStore.userInfo?.username || '游客',
    content: danmakuInput.value.trim(),
    color: '#FFD700',
    timestamp: Date.now(),
  }

  addDanmaku(message)
  danmakuInput.value = ''
}

function sendChat() {
  if (!chatInput.value.trim()) return

  const message: ChatMessage = {
    id: Date.now(),
    user: userStore.userInfo?.username || '游客',
    avatar: userStore.userInfo?.avatar || '',
    content: chatInput.value.trim(),
    timestamp: Date.now(),
    type: 'user',
  }

  addChatMessage(message)
  chatInput.value = ''
}

function handleLike() {
  likeCount.value++
  isLiked.value = true
  showLikeAnimation.value = true

  const id = Date.now()
  const x = Math.random() * 60 + 20
  const y = Math.random() * 40 + 30
  floatingLikes.value.push({ id, x, y })

  setTimeout(() => {
    floatingLikes.value = floatingLikes.value.filter(f => f.id !== id)
  }, 2000)

  setTimeout(() => {
    showLikeAnimation.value = false
  }, 300)
}

async function addToCart(product: Product) {
  try {
    await cartStore.handleAddToCart({
      productId: product.id,
      quantity: 1,
    })
    ElMessage.success(`已将"${product.name}"加入购物车`)
  } catch {
    ElMessage.success(`已将"${product.name}"加入购物车`)
  }
}

function goBack() {
  router.back()
}

function goToProductDetail(productId: number) {
  router.push(`/product/${productId}`)
}

let mockInterval: number | null = null

onMounted(() => {
  if (room.value) {
    viewerCount.value = room.value.viewerCount
    likeCount.value = room.value.likeCount
  }

  addChatMessage({
    id: 1,
    user: '系统',
    avatar: '',
    content: '欢迎来到直播间！请文明发言，共度美好时光。',
    timestamp: Date.now(),
    type: 'system',
  })

  mockInterval = window.setInterval(() => {
    if (Math.random() > 0.5) {
      addDanmaku(generateMockDanmaku())
    }
    if (Math.random() > 0.7) {
      const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)]
      addChatMessage({
        id: Date.now(),
        user: randomUser,
        avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
        content: mockDanmakuContents[Math.floor(Math.random() * mockDanmakuContents.length)],
        timestamp: Date.now(),
        type: 'user',
      })
    }
    if (Math.random() > 0.8) {
      viewerCount.value += Math.floor(Math.random() * 5) - 2
    }
  }, 2000)
})

onUnmounted(() => {
  if (mockInterval) {
    clearInterval(mockInterval)
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-900 text-white">
    <div class="bg-black/50 backdrop-blur-sm fixed top-0 left-0 right-0 z-50 px-4 py-3">
      <div class="container mx-auto flex items-center justify-between">
        <div class="flex items-center gap-4">
          <el-button
            type="text"
            :icon="ArrowLeft"
            class="text-white hover:!text-yellow-500"
            @click="goBack"
          />
          <div v-if="room">
            <h1 class="text-lg font-bold">{{ room.title }}</h1>
            <div class="flex items-center gap-4 text-sm text-gray-300">
              <div class="flex items-center gap-1">
                <el-avatar :src="room.hostAvatar" :size="20" />
                <span>{{ room.hostName }}</span>
              </div>
              <div class="flex items-center gap-1">
                <el-icon :size="14"><View /></el-icon>
                <span>{{ formatCount(viewerCount) }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <el-button
            type="primary"
            size="small"
            style="background-color: #D4AF37; border-color: #D4AF37;"
          >
            关注主播
          </el-button>
        </div>
      </div>
    </div>

    <div class="pt-16 flex">
      <div class="flex-1">
        <div class="relative aspect-video bg-gradient-to-br from-red-900/20 via-yellow-900/10 to-red-900/30 overflow-hidden">
          <div class="absolute inset-0 opacity-10 chinese-pattern-bg" />

          <div class="absolute inset-0 flex items-center justify-center">
            <div class="text-center">
              <div class="w-24 h-24 mx-auto mb-4 rounded-full bg-red-600/30 flex items-center justify-center border-4" style="border-color: #D4AF37;">
                <el-icon :size="48" style="color: #D4AF37;"><VideoPlay /></el-icon>
              </div>
              <h2 class="text-2xl font-bold mb-2" style="color: #D4AF37;">直播进行中</h2>
              <p class="text-gray-300">中华传统文化直播专场</p>
            </div>
          </div>

          <div class="absolute top-4 left-4 flex items-center gap-2">
            <div class="flex items-center gap-2 bg-black/50 px-3 py-1 rounded-full">
              <span class="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span class="text-sm font-medium">直播中</span>
            </div>
            <div class="flex items-center gap-1 bg-black/50 px-3 py-1 rounded-full">
              <el-icon :size="14"><View /></el-icon>
              <span class="text-sm">{{ formatCount(viewerCount) }}</span>
            </div>
          </div>

          <div class="absolute bottom-4 left-4 right-4">
            <div
              ref="danmakuContainer"
              class="h-32 overflow-hidden space-y-1"
            >
              <div
                v-for="msg in danmakuMessages.slice(-10)"
                :key="msg.id"
                class="flex items-center gap-2 animate-fade-in"
              >
                <span class="text-yellow-500 text-sm font-medium">{{ msg.user }}：</span>
                <span class="text-sm" :style="{ color: msg.color }">{{ msg.content }}</span>
              </div>
            </div>
          </div>

          <div
            v-for="like in floatingLikes"
            :key="like.id"
            class="absolute pointer-events-none animate-float-up"
            :style="{ left: `${like.x}%`, bottom: '20%' }"
          >
            <el-icon :size="32" style="color: #C41E3A;"><Star /></el-icon>
          </div>
        </div>

        <div class="bg-gray-800 p-4 flex items-center gap-4">
          <div class="flex-1 flex items-center gap-2">
            <el-input
              v-model="danmakuInput"
              placeholder="发送弹幕..."
              size="large"
              class="flex-1"
              @keyup.enter="sendDanmaku"
            >
              <template #append>
                <el-button
                  type="primary"
                  :icon="ChatDotRound"
                  style="background-color: #D4AF37; border-color: #D4AF37;"
                  @click="sendDanmaku"
                >
                  发送
                </el-button>
              </template>
            </el-input>
          </div>

          <el-button
            :type="isLiked ? 'primary' : 'default'"
            size="large"
            :icon="Star"
            class="like-button min-w-[80px]"
            :class="{
              'scale-110': showLikeAnimation,
            }"
            :style="isLiked ? 'background-color: #C41E3A; border-color: #C41E3A;' : ''"
            @click="handleLike"
          >
            <span class="font-bold">{{ formatCount(likeCount) }}</span>
          </el-button>

          <el-button
            type="default"
            size="large"
            :icon="Present"
          >
            礼物
          </el-button>
        </div>
      </div>

      <div class="w-80 bg-gray-800 flex flex-col">
        <div class="flex border-b border-gray-700">
          <button
            class="flex-1 py-3 text-center font-medium transition-colors"
            :class="{
              'text-yellow-500 border-b-2 border-yellow-500': activePanel === 'chat',
              'text-gray-400 hover:text-white': activePanel !== 'chat',
            }"
            @click="activePanel = 'chat'"
          >
            <el-icon class="mr-1"><Message /></el-icon>
            聊天
          </button>
          <button
            class="flex-1 py-3 text-center font-medium transition-colors"
            :class="{
              'text-yellow-500 border-b-2 border-yellow-500': activePanel === 'products',
              'text-gray-400 hover:text-white': activePanel !== 'products',
            }"
            @click="activePanel = 'products'"
          >
            <el-icon class="mr-1"><ShoppingCart /></el-icon>
            商品
            <el-badge
              v-if="room"
              :value="room.products?.length || 0"
              class="ml-1"
            />
          </button>
        </div>

        <div v-if="activePanel === 'chat'" class="flex-1 flex flex-col overflow-hidden">
          <div
            ref="chatContainer"
            class="flex-1 overflow-y-auto p-4 space-y-3"
          >
            <div
              v-for="msg in chatMessages"
              :key="msg.id"
              class="flex gap-3"
            >
              <el-avatar
                v-if="msg.type !== 'system'"
                :src="msg.avatar"
                :size="32"
              />
              <div
                class="flex-1 min-w-0"
                :class="{ 'text-center': msg.type === 'system' }"
              >
                <template v-if="msg.type === 'system'">
                  <span class="text-xs text-yellow-500 bg-yellow-500/20 px-2 py-1 rounded">
                    {{ msg.content }}
                  </span>
                </template>
                <template v-else>
                  <div class="text-sm text-yellow-500 mb-1">{{ msg.user }}</div>
                  <div class="text-sm text-gray-200 break-words">{{ msg.content }}</div>
                </template>
              </div>
            </div>
          </div>

          <div class="p-4 border-t border-gray-700">
            <el-input
              v-model="chatInput"
              placeholder="说点什么..."
              size="large"
              @keyup.enter="sendChat"
            >
              <template #append>
                <el-button
                  type="primary"
                  :icon="ChatDotRound"
                  style="background-color: #C41E3A; border-color: #C41E3A;"
                  @click="sendChat"
                >
                  发送
                </el-button>
              </template>
            </el-input>
          </div>
        </div>

        <div v-else-if="activePanel === 'products'" class="flex-1 overflow-y-auto p-4 space-y-4">
          <div
            v-for="(product, index) in room?.products"
            :key="product.id"
            class="bg-gray-700/50 rounded-lg overflow-hidden cursor-pointer hover:bg-gray-700 transition-colors"
          >
            <div class="flex gap-3 p-3">
              <div class="relative">
                <el-tag
                  size="small"
                  class="absolute -top-1 -left-1 z-10"
                  style="background-color: #C41E3A; border-color: #C41E3A;"
                >
                  {{ index + 1 }}
                </el-tag>
                <el-image
                  :src="product.image"
                  :alt="product.name"
                  fit="cover"
                  class="w-20 h-20 rounded"
                  @click.stop="goToProductDetail(product.id)"
                />
              </div>
              <div class="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <h4
                    class="font-medium text-sm truncate mb-1 hover:text-yellow-500 transition-colors"
                    @click.stop="goToProductDetail(product.id)"
                  >
                    {{ product.name }}
                  </h4>
                  <p class="text-xs text-gray-400 truncate">{{ product.origin }}</p>
                </div>
                <div class="flex items-center justify-between">
                  <div>
                    <span class="text-lg font-bold" style="color: #C41E3A;">¥{{ product.price }}</span>
                    <span
                      v-if="product.originalPrice"
                      class="ml-1 text-xs text-gray-500 line-through"
                    >
                      ¥{{ product.originalPrice }}
                    </span>
                  </div>
                  <el-button
                    size="small"
                    type="primary"
                    class="!text-xs !px-3"
                    style="background-color: #D4AF37; border-color: #D4AF37;"
                    @click.stop="addToCart(product)"
                  >
                    加购
                  </el-button>
                </div>
              </div>
            </div>
          </div>

          <el-empty
            v-if="!room?.products?.length"
            description="暂无商品"
            class="py-12"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes float-up {
  0% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-150px) scale(1.5);
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}

.animate-float-up {
  animation: float-up 2s ease-out forwards;
}

.like-button {
  transition: all 0.3s ease;
}

.like-button :deep(.el-icon) {
  transition: transform 0.3s ease;
}

.like-button:hover :deep(.el-icon) {
  transform: scale(1.2);
}

.chinese-pattern-bg {
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L35 25L60 30L35 35L30 60L25 35L0 30L25 25L30 0Z' fill='%23D4AF37'/%3E%3C/svg%3E");
}
</style>
