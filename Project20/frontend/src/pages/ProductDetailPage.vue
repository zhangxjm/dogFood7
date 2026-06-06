<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ShoppingCart, CreditCard, Location, Star, ArrowLeft } from '@element-plus/icons-vue'
import { ElMessage, ElRate } from 'element-plus'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import { getProductDetail, getProducts, getComments, type Product, type Comment } from '@/api/products'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const userStore = useUserStore()

const productId = computed(() => Number(route.params.id))
const activeTab = ref('detail')
const quantity = ref(1)
const activeImageIndex = ref(0)
const loading = ref(false)
const product = ref<Product | null>(null)
const relatedProducts = ref<Product[]>([])
const comments = ref<Comment[]>([])
const commentsLoading = ref(false)

const productImages = computed(() => {
  if (!product.value) return []
  const images = product.value.images || []
  if (product.value.image && !images.includes(product.value.image)) {
    return [product.value.image, ...images]
  }
  return images.length > 0 ? images : (product.value.image ? [product.value.image] : [])
})

const productSpecs = computed(() => {
  if (!product.value) return []
  return [
    { name: '品牌', value: '文创雅集' },
    { name: '产地', value: product.value.origin || '-' },
    { name: '分类', value: product.value.categoryName || '-' },
    { name: '等级', value: '特级' },
    { name: '保质期', value: '18个月' },
    { name: '储存方式', value: '阴凉干燥' },
  ]
})

async function fetchProduct() {
  loading.value = true
  try {
    const response = await getProductDetail(productId.value)
    if (response.code === 200) {
      const p = response.data
      product.value = {
        ...p,
        image: p.images?.[0] || p.image || '',
        rating: p.rating || 4.8,
      }
      await fetchRelatedProducts()
    } else {
      ElMessage.error(response.message || '商品不存在')
    }
  } catch (error) {
    console.error('Failed to fetch product:', error)
    ElMessage.error('加载商品失败')
  } finally {
    loading.value = false
  }
}

async function fetchRelatedProducts() {
  if (!product.value) return
  try {
    const response = await getProducts({
      categoryId: product.value.categoryId,
      pageSize: 8,
    })
    if (response.code === 200) {
      relatedProducts.value = response.data.list
        .filter((p: Product) => p.id !== product.value!.id)
        .slice(0, 4)
        .map((p: Product) => ({
          ...p,
          image: p.images?.[0] || p.image || '',
        }))
    }
  } catch (error) {
    console.error('Failed to fetch related products:', error)
  }
}

async function fetchComments() {
  commentsLoading.value = true
  try {
    const response = await getComments(productId.value, 1, 10)
    if (response.code === 200) {
      comments.value = response.data.list
    }
  } catch (error) {
    console.error('Failed to fetch comments:', error)
  } finally {
    commentsLoading.value = false
  }
}

function selectImage(index: number) {
  activeImageIndex.value = index
}

async function addToCart() {
  if (!product.value || cartStore.addingToCart) return
  const result = await cartStore.handleAddToCart({
    productId: product.value.id,
    quantity: quantity.value,
  })
  if (result) {
    ElMessage.success(`已将${quantity.value}件"${product.value.name}"加入购物车`)
  }
}

async function buyNow() {
  if (!product.value) return
  await addToCart()
  ElMessage.info('正在跳转到结算页面...')
  setTimeout(() => router.push('/checkout'), 500)
}

function goToDetail(id: number) {
  router.push(`/product/${id}`)
  activeImageIndex.value = 0
  quantity.value = 1
  activeTab.value = 'detail'
  product.value = null
  relatedProducts.value = []
  comments.value = []
}

function goBack() {
  router.back()
}

watch(activeTab, (tab) => {
  if (tab === 'comments' && comments.value.length === 0) {
    fetchComments()
  }
})

onMounted(() => {
  fetchProduct()
  if (userStore.isLoggedIn) {
    cartStore.fetchCart()
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div class="container mx-auto px-4 py-6">
      <el-button
        type="text"
        :icon="ArrowLeft"
        class="mb-4 hover:!text-red-700"
        style="color: #C41E3A;"
        @click="goBack"
      >
        返回列表
      </el-button>

      <div v-loading="loading">
        <div v-if="product" class="bg-white rounded-lg shadow-md p-6 mb-6">
          <div class="flex flex-col lg:flex-row gap-8">
            <div class="w-full lg:w-1/2">
              <div class="mb-4 rounded-lg overflow-hidden border-2" style="border-color: rgba(212, 175, 55, 0.2);">
                <el-image
                  :src="productImages[activeImageIndex] || product.image"
                  :alt="product.name"
                  fit="contain"
                  class="w-full h-96"
                />
              </div>
              <div class="flex gap-3" v-if="productImages.length > 1">
                <div
                  v-for="(img, index) in productImages"
                  :key="index"
                  class="w-20 h-20 rounded cursor-pointer overflow-hidden border-2 transition-all"
                  :class="{
                    'shadow-lg': activeImageIndex === index,
                    'hover:border-yellow-500/50': activeImageIndex !== index,
                  }"
                  :style="activeImageIndex === index ? 'border-color: #C41E3A;' : 'border-color: transparent;'"
                  @click="selectImage(index)"
                >
                  <el-image
                    :src="img"
                    fit="cover"
                    class="w-full h-full"
                  />
                </div>
              </div>
            </div>

            <div class="w-full lg:w-1/2">
              <h1 class="text-2xl font-bold text-gray-800 mb-4">{{ product.name }}</h1>

              <div class="flex items-center gap-4 mb-4">
                <span class="text-3xl font-bold" style="color: #C41E3A;">¥{{ product.price }}</span>
                <span
                  v-if="product.originalPrice && product.originalPrice > product.price"
                  class="text-lg text-gray-400 line-through"
                >
                  ¥{{ product.originalPrice }}
                </span>
                <el-tag
                  v-if="product.originalPrice && product.originalPrice > product.price"
                  type="danger"
                  style="background-color: #C41E3A; border-color: #C41E3A;"
                >
                  限时优惠
                </el-tag>
              </div>

              <div class="bg-gray-50 rounded-lg p-4 mb-6 space-y-3">
                <div class="flex items-center gap-2 text-gray-600">
                  <el-icon :size="16"><Location /></el-icon>
                  <span>产地：{{ product.origin || '-' }}</span>
                </div>
                <div class="flex items-center gap-2 text-gray-600">
                  <span>库存：<span class="font-medium" style="color: #C41E3A;">{{ product.stock }}</span> 件</span>
                </div>
                <div class="flex items-center gap-2 text-gray-600">
                  <span>销量：{{ product.sales || 0 }} 件</span>
                </div>
                <div class="flex items-center gap-2 text-gray-600">
                  <el-rate
                    :model-value="product.rating || 4.8"
                    disabled
                    :max="5"
                    size="small"
                  />
                  <span class="ml-2">{{ product.rating || 4.8 }} 分</span>
                </div>
              </div>

              <p class="text-gray-600 mb-6 leading-relaxed">{{ product.description }}</p>

              <div class="flex items-center gap-4 mb-6">
                <span class="text-gray-600">购买数量：</span>
                <el-input-number
                  v-model="quantity"
                  :min="1"
                  :max="product.stock"
                  size="large"
                />
              </div>

              <div class="flex gap-4">
                <el-button
                  size="large"
                  type="primary"
                  :icon="ShoppingCart"
                  class="flex-1 h-12 text-base"
                  :loading="cartStore.addingToCart"
                  style="background-color: #D4AF37; border-color: #D4AF37;"
                  @click="addToCart"
                >
                  加入购物车
                </el-button>
                <el-button
                  size="large"
                  type="primary"
                  :icon="CreditCard"
                  class="flex-1 h-12 text-base"
                  :loading="cartStore.addingToCart"
                  style="background-color: #C41E3A; border-color: #C41E3A;"
                  @click="buyNow"
                >
                  立即购买
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="product" class="bg-white rounded-lg shadow-md mb-6">
          <el-tabs v-model="activeTab" class="detail-tabs">
            <el-tab-pane label="商品详情" name="detail">
              <div class="p-6">
                <h3 class="text-lg font-bold mb-4" style="color: #C41E3A;">商品规格</h3>
                <el-table
                  :data="productSpecs"
                  border
                  :show-header="false"
                  class="mb-6"
                >
                  <el-table-column prop="name" width="150" class-name="bg-gray-50 font-medium text-gray-700" />
                  <el-table-column prop="value" />
                </el-table>

                <h3 class="text-lg font-bold mb-4" style="color: #C41E3A;">商品描述</h3>
                <p class="text-gray-600 leading-relaxed">{{ product.description }}</p>
              </div>
            </el-tab-pane>

            <el-tab-pane label="商品评价" name="comments">
              <div class="p-6" v-loading="commentsLoading">
                <div v-if="comments.length > 0" class="space-y-4">
                  <div
                    v-for="comment in comments"
                    :key="comment.id"
                    class="border-b border-gray-100 pb-4 last:border-0"
                  >
                    <div class="flex items-center gap-3 mb-2">
                      <el-avatar :src="comment.avatar" :size="40" />
                      <div>
                        <div class="font-medium text-gray-800">{{ comment.username }}</div>
                        <el-rate
                          :model-value="comment.rating"
                          disabled
                          :max="5"
                          size="small"
                        />
                      </div>
                      <span class="ml-auto text-gray-400 text-sm">{{ comment.createdAt }}</span>
                    </div>
                    <p class="text-gray-600 pl-12">{{ comment.content }}</p>
                  </div>
                </div>
                <el-empty v-else description="暂无评价" class="py-12" />
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="text-xl font-bold mb-6" style="color: #C41E3A;">相关商品</h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <el-card
              v-for="related in relatedProducts"
              :key="related.id"
              class="cursor-pointer hover:shadow-lg transition-all duration-300 group"
              shadow="hover"
              @click="goToDetail(related.id)"
            >
              <div class="overflow-hidden">
                <el-image
                  :src="related.image"
                  :alt="related.name"
                  fit="cover"
                  class="w-full h-36 group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div class="mt-2">
                <h4 class="font-medium text-gray-800 text-sm truncate mb-1">
                  {{ related.name }}
                </h4>
                <span class="text-lg font-bold" style="color: #C41E3A;">¥{{ related.price }}</span>
              </div>
            </el-card>
          </div>
        </div>

        <el-empty v-if="!product && !loading" description="商品不存在" class="py-20" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-tabs :deep(.el-tabs__item.is-active) {
  color: #c41e3a;
}
.detail-tabs :deep(.el-tabs__active-bar) {
  background-color: #c41e3a;
}
.detail-tabs :deep(.el-tabs__item:hover) {
  color: #c41e3a;
}
</style>
