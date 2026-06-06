<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import type { Product } from '@/api/products'
import { ElMessage, ElMessageBox } from 'element-plus'

const products = ref<Product[]>([
  { id: 1, name: '故宫文创书签套装', price: 68, originalPrice: 88, categoryId: 1, categoryName: '文具', stock: 100, sales: 500, image: '', images: [], description: '', rating: 4.8, status: 1, createdAt: '2024-01-01', origin: '北京' },
  { id: 2, name: '青花瓷茶具套装', price: 299, originalPrice: 399, categoryId: 2, categoryName: '茶具', stock: 50, sales: 200, image: '', images: [], description: '', rating: 4.9, status: 1, createdAt: '2024-01-01', origin: '景德镇' },
  { id: 3, name: '丝绸围巾', price: 199, originalPrice: 259, categoryId: 3, categoryName: '服饰', stock: 80, sales: 350, image: '', images: [], description: '', rating: 4.7, status: 1, createdAt: '2024-01-01', origin: '杭州' },
])

const loading = ref(false)
const keyword = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentProduct = ref<Partial<Product>>({})

const handleAdd = () => {
  isEdit.value = false
  currentProduct.value = {
    name: '',
    price: 0,
    categoryName: '',
    categoryId: 0,
    stock: 0,
    description: '',
  }
  dialogVisible.value = true
}

const handleEdit = (product: Product) => {
  isEdit.value = true
  currentProduct.value = { ...product }
  dialogVisible.value = true
}

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这个商品吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    products.value = products.value.filter(p => p.id !== id)
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const handleSave = () => {
  if (isEdit.value && currentProduct.value.id) {
    const index = products.value.findIndex(p => p.id === currentProduct.value.id)
    if (index > -1) {
      products.value[index] = { ...products.value[index], ...currentProduct.value } as Product
    }
    ElMessage.success('修改成功')
  } else {
    const newProduct = {
      ...currentProduct.value,
      id: Math.max(...products.value.map(p => p.id)) + 1,
      image: '',
      sales: 0,
      rating: 5,
    } as Product
    products.value.push(newProduct)
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-3xl font-bold text-gray-800">商品管理</h1>
        <el-button
          type="primary"
          style="background-color: #C41E3A; border-color: #C41E3A;"
          @click="handleAdd"
        >
          <el-icon class="mr-1"><Plus /></el-icon>
          添加商品
        </el-button>
      </div>

      <div class="bg-white rounded-lg shadow-md p-6">
        <div class="mb-4">
          <el-input
            v-model="keyword"
            placeholder="搜索商品..."
            class="max-w-md"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>

        <el-table :data="products" v-loading="loading" stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="name" label="商品名称" min-width="200" />
          <el-table-column prop="category" label="分类" width="120" />
          <el-table-column prop="price" label="价格" width="120">
            <template #default="{ row }">
              <span style="color: #C41E3A;">¥{{ row.price }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="stock" label="库存" width="100" />
          <el-table-column prop="sales" label="销量" width="100" />
          <el-table-column prop="rating" label="评分" width="100" />
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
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

      <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑商品' : '添加商品'" width="600px">
        <el-form label-width="80px" class="mt-4">
          <el-form-item label="商品名称">
            <el-input v-model="currentProduct.name" placeholder="请输入商品名称" />
          </el-form-item>
          <el-form-item label="分类">
            <el-input v-model="currentProduct.categoryName" placeholder="请输入分类" />
          </el-form-item>
          <el-form-item label="价格">
            <el-input-number v-model="currentProduct.price" :min="0" :precision="2" />
          </el-form-item>
          <el-form-item label="库存">
            <el-input-number v-model="currentProduct.stock" :min="0" />
          </el-form-item>
          <el-form-item label="描述">
            <el-input
              v-model="currentProduct.description"
              type="textarea"
              :rows="3"
              placeholder="请输入商品描述"
            />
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
