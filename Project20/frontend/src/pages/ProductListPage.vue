<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, ShoppingCart, Location } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import { getCategories, getProducts, type Category, type Product } from '@/api/products'

const router = useRouter()
const cartStore = useCartStore()
const userStore = useUserStore()

const searchQuery = ref('')
const activeCategory = ref<number>(0)
const currentPage = ref(1)
const pageSize = 12
const loading = ref(false)
const categories = ref<Category[]>([])
const products = ref<Product[]>([])
const totalProducts = ref(0)

const allCategories = computed(() => [
  { id: 0, name: '全部', icon: '🏠' },
  ...categories.value
])

const paginatedProducts = computed(() => products.value)

async function fetchCategories() {
  try {
    const response = await getCategories()
    if (response.code === 200) {
      categories.value = response.data
    }
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

async function fetchProducts() {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize,
    }
    if (activeCategory.value !== 0) {
      params.categoryId = activeCategory.value
    }
    if (searchQuery.value.trim()) {
      params.keyword = searchQuery.value.trim()
    }
    const response = await getProducts(params)
    if (response.code === 200) {
      products.value = response.data.list.map((p: any) => ({
        ...p,
        image: p.images?.[0] || p.image || '',
      }))
      totalProducts.value = response.data.total
    }
  } catch (error) {
    console.error('Failed to fetch products:', error)
  } finally {
    loading.value = false
  }
}

function handleCategoryClick(categoryId: number) {
  activeCategory.value = categoryId
  currentPage.value = 1
  fetchProducts()
}

function handleSearch() {
  currentPage.value = 1
  fetchProducts()
}

function handlePageChange(page: number) {
  currentPage.value = page
  fetchProducts()
}

function goToDetail(product: Product) {
  router.push(`/product/${product.id}`)
}

async function addToCart(product: Product, event: Event) {
  event.stopPropagation()
  if (cartStore.addingToCart) return
  const result = await cartStore.handleAddToCart({
    productId: product.id,
    quantity: 1,
  })
  if (result) {
    ElMessage.success(`已将"${product.name}"加入购物车`)
  }
}

onMounted(async () => {
  await fetchCategories()
  await fetchProducts()
  if (userStore.isLoggedIn) {
    cartStore.fetchCart()
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div class="container mx-auto px-4 py-6">
      <div class="mb-6">
        <div class="flex items-center gap-4 mb-6">
          <h1 class="text-2xl font-bold" style="color: #C41E3A;">商品列表</h1>
          <div class="flex-1 max-w-xl flex gap-2">
            <el-input
              v-model="searchQuery"
              placeholder="搜索商品名称、产地..."
              :prefix-icon="Search"
              size="large"
              class="w-full"
              @keyup.enter="handleSearch"
            />
            <el-button type="primary" size="large" @click="handleSearch" style="background-color: #C41E3A; border-color: #C41E3A;">
              搜索
            </el-button>
          </div>
          <el-button
            type="primary"
            size="large"
            :icon="ShoppingCart"
            @click="router.push('/cart')"
            style="background-color: #C41E3A; border-color: #C41E3A;"
          >
            购物车
            <el-badge
              v-if="cartStore.totalCount > 0"
              :value="cartStore.totalCount"
              class="ml-1"
            />
          </el-button>
        </div>

        <div class="flex gap-6">
          <div class="w-56 flex-shrink-0">
            <el-card class="shadow-md">
              <template #header>
                <span class="font-bold" style="color: #D4AF37;">商品分类</span>
              </template>
              <div class="space-y-1">
                <div
                  v-for="category in allCategories"
                  :key="category.id"
                  class="px-3 py-2 rounded cursor-pointer transition-colors"
                  :class="{
                    'text-white': activeCategory === category.id,
                    'hover:bg-red-50': activeCategory !== category.id,
                  }"
                  :style="activeCategory === category.id ? 'background-color: #C41E3A;' : ''"
                  @click="handleCategoryClick(category.id)"
                >
                  <span class="mr-2">{{ category.icon }}</span>
                  {{ category.name }}
                </div>
              </div>
            </el-card>
          </div>

          <div class="flex-1">
            <div class="flex items-center justify-between mb-4">
              <div class="text-gray-600">
                共 <span class="font-bold" style="color: #C41E3A;">{{ totalProducts }}</span> 件商品
              </div>
            </div>

            <div
              v-if="paginatedProducts.length > 0"
              v-loading="loading"
              class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              <el-card
                v-for="product in paginatedProducts"
                :key="product.id"
                class="product-card cursor-pointer hover:shadow-lg transition-all duration-300 group"
                shadow="hover"
                @click="goToDetail(product)"
              >
                <div class="relative overflow-hidden">
                  <el-image
                    :src="product.image"
                    :alt="product.name"
                    fit="cover"
                    class="w-full h-48 rounded group-hover:scale-105 transition-transform duration-300"
                  />
                  <el-tag
                    v-if="product.originalPrice"
                    type="danger"
                    size="small"
                    class="absolute top-2 left-2"
                    style="background-color: #C41E3A; border-color: #C41E3A;"
                  >
                    优惠
                  </el-tag>
                </div>
                <div class="mt-3">
                  <h3 class="font-medium text-gray-800 truncate mb-2">
                    {{ product.name }}
                  </h3>
                  <div class="flex items-center gap-1 text-gray-500 text-sm mb-2">
                    <el-icon :size="14"><Location /></el-icon>
                    <span class="truncate">{{ product.origin }}</span>
                  </div>
                  <div class="flex items-end justify-between">
                    <div>
                      <span class="text-xl font-bold" style="color: #C41E3A;">¥{{ product.price }}</span>
                      <span
                        v-if="product.originalPrice"
                        class="ml-2 text-sm text-gray-400 line-through"
                      >
                        ¥{{ product.originalPrice }}
                      </span>
                    </div>
                    <el-button
                      size="small"
                      type="primary"
                      style="background-color: #D4AF37; border-color: #D4AF37;"
                      @click.stop="addToCart(product, $event)"
                    >
                      加入购物车
                    </el-button>
                  </div>
                </div>
              </el-card>
            </div>

            <el-empty
              v-else
              description="暂无符合条件的商品"
              class="py-16"
            />

            <div
              v-if="totalProducts > pageSize"
              class="flex justify-center mt-8"
            >
              <el-pagination
                v-model:current-page="currentPage"
                :page-size="pageSize"
                :total="totalProducts"
                layout="prev, pager, next, total"
                :prev-text="'上一页'"
                :next-text="'下一页'"
                @current-change="handlePageChange"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-card :deep(.el-card__body) {
  padding: 16px;
}
</style>
