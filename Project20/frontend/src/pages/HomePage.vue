<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getFeaturedProducts, getCategories } from '@/api/products'
import { getFeaturedLives } from '@/api/lives'
import type { Product, Category } from '@/api/products'
import type { LiveRoom } from '@/api/lives'
import { ArrowRight, VideoPlay, Star, ShoppingCart, HotWater } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

const categories = ref<Category[]>([])
const products = ref<Product[]>([])
const liveRooms = ref<LiveRoom[]>([])
const loading = ref(false)

const mockCategories: Category[] = [
  { id: 1, name: '文房四宝', icon: '✒️', image: '', parentId: 0, sort: 1 },
  { id: 2, name: '陶瓷茶具', icon: '🍵', image: '', parentId: 0, sort: 2 },
  { id: 3, name: '丝绸服饰', icon: '🧣', image: '', parentId: 0, sort: 3 },
  { id: 4, name: '文创礼品', icon: '🎁', image: '', parentId: 0, sort: 4 },
  { id: 5, name: '首饰配饰', icon: '💎', image: '', parentId: 0, sort: 5 },
  { id: 6, name: '家居摆件', icon: '🏺', image: '', parentId: 0, sort: 6 },
]

const mockProducts: Product[] = [
  { id: 1, name: '故宫文创书签套装', description: '精美的故宫主题书签，送礼佳品', price: 68, originalPrice: 88, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20palace%20museum%20bookmark%20set%20traditional%20red%20gold&image_size=square', images: [], categoryId: 1, categoryName: '文创礼品', stock: 100, sales: 1520, rating: 4.9, status: 1, createdAt: '2024-01-01', origin: '北京' },
  { id: 2, name: '青花瓷茶具套装', description: '传统工艺制作的青花瓷茶具', price: 299, originalPrice: 399, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=blue%20white%20porcelain%20tea%20set%20chinese%20traditional&image_size=square', images: [], categoryId: 2, categoryName: '陶瓷茶具', stock: 50, sales: 856, rating: 4.8, status: 1, createdAt: '2024-01-01', origin: '景德镇' },
  { id: 3, name: '苏绣丝绸围巾', description: '苏州刺绣，传统工艺', price: 199, originalPrice: 259, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=suzhou%20embroidery%20silk%20scarf%20chinese%20style&image_size=square', images: [], categoryId: 3, categoryName: '丝绸服饰', stock: 80, sales: 2341, rating: 4.7, status: 1, createdAt: '2024-01-01', origin: '苏州' },
  { id: 4, name: '文房四宝套装', description: '笔墨纸砚，文人必备', price: 358, originalPrice: 458, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20calligraphy%20four%20treasures%20brush%20ink%20paper%20inkstone&image_size=square', images: [], categoryId: 4, categoryName: '文房四宝', stock: 30, sales: 423, rating: 4.9, status: 1, createdAt: '2024-01-01', origin: '安徽' },
  { id: 5, name: '景泰蓝手镯', description: '传统景泰蓝工艺，精美绝伦', price: 499, originalPrice: 699, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20cloisonne%20bracelet%20traditional%20craft&image_size=square', images: [], categoryId: 5, categoryName: '首饰配饰', stock: 20, sales: 189, rating: 4.8, status: 1, createdAt: '2024-01-01', origin: '北京' },
  { id: 6, name: '景德镇陶瓷花瓶', description: '景德镇手工制作，家居摆件', price: 588, originalPrice: 788, image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=jingdezhen%20porcelain%20vase%20chinese%20traditional&image_size=square', images: [], categoryId: 6, categoryName: '家居摆件', stock: 15, sales: 98, rating: 4.9, status: 1, createdAt: '2024-01-01', origin: '景德镇' },
]

const mockLiveRooms: LiveRoom[] = [
  { id: 1, title: '故宫文创专场直播', cover: '', coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20palace%20museum%20cultural%20live%20streaming%20room&image_size=landscape_16_9', hostId: 1, hostName: '文创小姐姐', hostAvatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20female%20host%20traditional%20style%20portrait&image_size=square', status: 'living', isLive: true, viewerCount: 12500, likeCount: 56000, productIds: [1, 2], createdAt: '2024-01-01' },
  { id: 2, title: '瓷器茶具赏析', cover: '', coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20tea%20ceremony%20porcelain%20live%20streaming&image_size=landscape_16_9', hostId: 2, hostName: '茶道大师', hostAvatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20tea%20master%20portrait%20traditional&image_size=square', status: 'living', isLive: true, viewerCount: 8300, likeCount: 32000, productIds: [2], createdAt: '2024-01-01' },
  { id: 3, title: '苏绣技艺展示', cover: '', coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=suzhou%20embroidery%20demonstration%20live%20streaming&image_size=landscape_16_9', hostId: 3, hostName: '刺绣传承人', hostAvatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20embroidery%20artist%20portrait&image_size=square', status: 'living', isLive: true, viewerCount: 5600, likeCount: 21000, productIds: [3], createdAt: '2024-01-01' },
]

const fetchData = async () => {
  loading.value = true
  try {
    const productsRes = await getFeaturedProducts()
    if (productsRes.code === 200 && productsRes.data.length > 0) {
      products.value = productsRes.data
    } else {
      products.value = mockProducts
    }

    const categoriesRes = await getCategories()
    if (categoriesRes.code === 200 && categoriesRes.data.length > 0) {
      categories.value = categoriesRes.data
    } else {
      categories.value = mockCategories
    }

    const livesRes = await getFeaturedLives()
    if (livesRes.code === 200 && livesRes.data.length > 0) {
      liveRooms.value = livesRes.data.map((r: any) => ({
        ...r,
        hostName: r.hostName || r.anchorName,
        hostAvatar: r.hostAvatar || r.anchorAvatar,
        coverImage: r.coverImage || r.coverImage,
        viewerCount: r.viewerCount || r.viewerCount || 0
      }))
    } else {
      liveRooms.value = mockLiveRooms
    }
  } catch (error) {
    products.value = mockProducts
    categories.value = mockCategories
    liveRooms.value = mockLiveRooms
  } finally {
    loading.value = false
  }
}

const formatViewerCount = (count: number | undefined) => {
  if (count === undefined || count === null) return '0'
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}

const goToProduct = (id: number) => {
  router.push(`/product/${id}`)
}

const goToLive = (id: number) => {
  router.push(`/live/${id}`)
}

const addToCart = (e: Event, product: Product) => {
  e.stopPropagation()
  ElMessage.success(`已将「${product.name}」加入购物车`)
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <section class="relative h-[500px] overflow-hidden" style="background: linear-gradient(135deg, #8B1830 0%, #C41E3A 50%, #A01835 100%);">
      <div class="absolute inset-0 opacity-20 hero-pattern-bg"></div>
      <div class="relative max-w-7xl mx-auto px-4 h-full flex items-center">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center h-full">
          <div class="text-white">
            <div class="inline-block px-4 py-1 rounded-full text-sm mb-6" style="background-color: rgba(212, 175, 55, 0.3); border: 1px solid #D4AF37;">
              传承千年文化 · 品味东方美学
            </div>
            <h1 class="text-4xl lg:text-6xl font-bold mb-6 leading-tight" style="font-family: 'Noto Serif SC', serif;">
              文创雅集
            </h1>
            <p class="text-xl lg:text-2xl mb-8 opacity-90" style="font-family: 'Noto Serif SC', serif;">
              让传统文化 · 融入生活
            </p>
            <p class="text-lg mb-10 opacity-80 max-w-lg">
              精选故宫文创、传统工艺、非遗传承作品，每一件都承载着中华文化的深厚底蕴。
            </p>
            <div class="flex gap-4">
              <el-button
                size="large"
                class="px-8 h-14 text-lg font-medium"
                style="background-color: #D4AF37; border-color: #D4AF37; color: #8B1830;"
                @click="router.push('/products')"
              >
                立即选购
                <el-icon class="ml-2"><ArrowRight /></el-icon>
              </el-button>
              <el-button
                size="large"
                class="px-8 h-14 text-lg font-medium"
                style="background-color: transparent; border-color: #D4AF37; color: #D4AF37;"
                @click="router.push('/lives')"
              >
                <el-icon class="mr-2"><VideoPlay /></el-icon>
                观看直播
              </el-button>
            </div>
          </div>
          <div class="hidden lg:block">
            <div class="relative">
              <div class="absolute -top-10 -right-10 w-64 h-64 rounded-full opacity-30" style="background: radial-gradient(circle, #D4AF37 0%, transparent 70%);"></div>
              <div class="absolute -bottom-10 -left-10 w-48 h-48 rounded-full opacity-20" style="background: radial-gradient(circle, #D4AF37 0%, transparent 70%);"></div>
              <img
                src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20traditional%20cultural%20products%20collage%20porcelain%20silk%20calligraphy&image_size=square_hd"
                alt="文创产品"
                class="relative z-10 w-full max-w-md mx-auto rounded-2xl shadow-2xl"
                style="border: 4px solid #D4AF37;"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-16 max-w-7xl mx-auto px-4">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="text-3xl font-bold text-gray-800" style="font-family: 'Noto Serif SC', serif;">精选分类</h2>
          <p class="text-gray-500 mt-2">探索传统文化的多样魅力</p>
        </div>
        <router-link to="/products" class="flex items-center gap-2 hover:opacity-80 transition-opacity" style="color: #C41E3A;">
          查看全部
          <el-icon><ArrowRight /></el-icon>
        </router-link>
      </div>
      <div class="grid grid-cols-3 md:grid-cols-6 gap-4">
        <div
          v-for="category in categories"
          :key="category.id"
          class="bg-white rounded-xl p-4 text-center cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 group"
          @click="router.push('/products')"
        >
          <div class="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center text-3xl" style="background-color: #FFF5F5;">
            {{ category.icon }}
          </div>
          <p class="font-medium text-gray-800 group-hover:text-red-600 transition-colors">{{ category.name }}</p>
        </div>
      </div>
    </section>

    <section class="py-16" style="background: linear-gradient(180deg, #FFF5F5 0%, #FFFFFF 100%);">
      <div class="max-w-7xl mx-auto px-4">
        <div class="flex items-center justify-between mb-8">
          <div class="flex items-center gap-3">
            <h2 class="text-3xl font-bold text-gray-800" style="font-family: 'Noto Serif SC', serif;">
              精选好物
            </h2>
            <div class="flex items-center gap-1" style="color: #C41E3A;">
              <el-icon><HotWater /></el-icon>
              <span class="font-medium">热门</span>
            </div>
          </div>
          <router-link to="/products" class="flex items-center gap-2 hover:opacity-80 transition-opacity" style="color: #C41E3A;">
            查看更多
            <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>
        <div v-loading="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="product in products"
            :key="product.id"
            class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
            @click="goToProduct(product.id)"
          >
            <div class="relative overflow-hidden">
              <img
                :src="product.image"
                :alt="product.name"
                class="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div v-if="product.originalPrice" class="absolute top-3 left-3 px-2 py-1 rounded text-xs font-medium text-white" style="background-color: #C41E3A;">
                特惠
              </div>
              <button
                class="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                style="color: #C41E3A;"
                @click="addToCart($event, product)"
              >
                <el-icon><ShoppingCart /></el-icon>
              </button>
            </div>
            <div class="p-4">
              <h3 class="text-lg font-semibold text-gray-800 truncate">{{ product.name }}</h3>
              <p class="text-sm text-gray-500 mt-1 line-clamp-2 h-10">{{ product.description }}</p>
              <div class="flex items-center mt-2">
                <div class="flex items-center text-yellow-500">
                  <el-icon class="text-yellow-500"><Star /></el-icon>
                  <span class="text-sm text-gray-600 ml-1">{{ product.rating }}</span>
                </div>
                <span class="text-sm text-gray-400 ml-4">已售 {{ product.sales }}</span>
              </div>
              <div class="flex items-baseline gap-2 mt-3">
                <span class="text-2xl font-bold" style="color: #C41E3A;">¥{{ product.price }}</span>
                <span v-if="product.originalPrice" class="text-sm text-gray-400 line-through">
                  ¥{{ product.originalPrice }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-16 max-w-7xl mx-auto px-4">
      <div class="flex items-center justify-between mb-8">
        <div class="flex items-center gap-3">
          <h2 class="text-3xl font-bold text-gray-800" style="font-family: 'Noto Serif SC', serif;">热门直播</h2>
          <div class="flex items-center gap-1" style="color: #C41E3A;">
            <span class="w-2 h-2 rounded-full animate-pulse" style="background-color: #C41E3A;"></span>
            <span class="font-medium">直播中</span>
          </div>
        </div>
        <router-link to="/lives" class="flex items-center gap-2 hover:opacity-80 transition-opacity" style="color: #C41E3A;">
          更多直播
          <el-icon><ArrowRight /></el-icon>
        </router-link>
      </div>
      <div v-loading="loading" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          v-for="room in liveRooms"
          :key="room.id"
          class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
          @click="goToLive(room.id)"
        >
          <div class="relative">
            <img
              :src="room.coverImage || room.cover"
              :alt="room.title"
              class="w-full h-48 object-cover"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            <div class="absolute top-3 left-3 flex items-center gap-2">
              <div class="px-2 py-1 rounded text-xs font-medium text-white flex items-center" style="background-color: #C41E3A;">
                <span class="w-2 h-2 rounded-full mr-1 animate-pulse" style="background-color: white;"></span>
                直播中
              </div>
              <div class="px-2 py-1 rounded text-xs font-medium text-white" style="background-color: rgba(0,0,0,0.5);">
                {{ formatViewerCount(room.viewerCount) }} 观看
              </div>
            </div>
            <div class="absolute bottom-3 right-3 w-12 h-12 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style="background-color: rgba(196, 30, 58, 0.9);">
              <el-icon class="text-white text-xl"><VideoPlay /></el-icon>
            </div>
          </div>
          <div class="p-4">
            <h3 class="text-lg font-semibold text-gray-800 truncate">{{ room.title }}</h3>
            <div class="flex items-center mt-3">
              <img
                :src="room.hostAvatar"
                :alt="room.hostName"
                class="w-8 h-8 rounded-full object-cover"
              />
              <span class="ml-2 text-sm text-gray-600">{{ room.hostName }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-16" style="background: linear-gradient(135deg, #8B1830 0%, #C41E3A 100%);">
      <div class="max-w-4xl mx-auto px-4 text-center text-white">
        <h2 class="text-3xl font-bold mb-4" style="font-family: 'Noto Serif SC', serif;">传承文化 · 匠心独运</h2>
        <p class="text-lg opacity-90 mb-8">
          我们致力于将中华传统文化与现代生活相结合，让更多人感受到中华文化的魅力
        </p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="text-center">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style="background-color: rgba(212, 175, 55, 0.3);">
              <span class="text-2xl">🏆</span>
            </div>
            <h3 class="text-xl font-semibold mb-2">正品保证</h3>
            <p class="opacity-80">所有商品均为正品，质量有保障</p>
          </div>
          <div class="text-center">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style="background-color: rgba(212, 175, 55, 0.3);">
              <span class="text-2xl">🚚</span>
            </div>
            <h3 class="text-xl font-semibold mb-2">极速配送</h3>
            <p class="opacity-80">全国包邮，快速送达</p>
          </div>
          <div class="text-center">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style="background-color: rgba(212, 175, 55, 0.3);">
              <span class="text-2xl">💝</span>
            </div>
            <h3 class="text-xl font-semibold mb-2">贴心服务</h3>
            <p class="opacity-80">7天无理由退换，售后无忧</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-pattern-bg {
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23D4AF37' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}
</style>
