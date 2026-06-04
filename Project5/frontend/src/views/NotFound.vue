<template>
  <div class="not-found">
    <div class="not-found-container">
      <div class="not-found-icon">
        <el-icon :size="120" color="#409eff"><WarningFilled /></el-icon>
      </div>
      
      <h1 class="error-code">404</h1>
      
      <h2 class="error-title">页面走丢了</h2>
      
      <p class="error-desc">
        抱歉，您访问的页面不存在或已被移除。<br />
        请检查网址是否正确，或返回首页继续浏览。
      </p>
      
      <div class="error-tips">
        <el-alert
          title="温馨提示"
          type="info"
          :closable="false"
          show-icon
        >
          <ul class="tips-list">
            <li>请确认您输入的网址是否正确</li>
            <li>页面可能已被删除或移动到其他位置</li>
            <li>点击下方按钮返回首页</li>
          </ul>
        </el-alert>
      </div>
      
      <div class="action-buttons">
        <el-button type="primary" size="large" @click="goHome">
          <el-icon><HomeFilled /></el-icon>
          返回首页
        </el-button>
        <el-button size="large" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回上一页
        </el-button>
      </div>
      
      <div class="help-section">
        <p class="help-text">
          如果您在使用过程中遇到问题，可以
          <el-button type="primary" link @click="contactUs">联系我们</el-button>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { WarningFilled, HomeFilled, ArrowLeft } from '@element-plus/icons-vue'

const router = useRouter()

function goHome() {
  router.push('/dashboard')
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/dashboard')
  }
}

function contactUs() {
  ElMessage.info('请拨打客服热线：400-888-8888')
}
</script>

<style scoped lang="scss">
.not-found {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
  padding: 40px 20px;
}

.not-found-container {
  max-width: 600px;
  width: 100%;
  text-align: center;
  background: #fff;
  border-radius: 16px;
  padding: 60px 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.not-found-icon {
  margin-bottom: 20px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.error-code {
  font-size: 120px;
  font-weight: 700;
  color: #409eff;
  margin: 0;
  line-height: 1;
  text-shadow: 2px 2px 4px rgba(64, 158, 255, 0.3);
}

.error-title {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  margin: 20px 0 12px;
}

.error-desc {
  font-size: 16px;
  color: #606266;
  line-height: 1.8;
  margin: 0 0 30px;
}

.error-tips {
  margin-bottom: 30px;
  text-align: left;
  
  .tips-list {
    margin: 10px 0 0;
    padding-left: 20px;
    
    li {
      font-size: 14px;
      color: #606266;
      line-height: 2;
    }
  }
}

.action-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 30px;
  flex-wrap: wrap;
  
  .el-button {
    padding: 12px 32px;
    font-size: 16px;
    border-radius: 8px;
  }
}

.help-section {
  padding-top: 24px;
  border-top: 1px solid #ebeef5;
  
  .help-text {
    font-size: 14px;
    color: #909399;
    margin: 0;
  }
}

@media (max-width: 768px) {
  .not-found-container {
    padding: 40px 20px;
  }
  
  .error-code {
    font-size: 80px;
  }
  
  .error-title {
    font-size: 22px;
  }
  
  .error-desc {
    font-size: 14px;
  }
  
  .action-buttons {
    flex-direction: column;
    
    .el-button {
      width: 100%;
    }
  }
}
</style>
