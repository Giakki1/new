<template>
  <div class="edit-container">
    <!-- 侧边栏导航 -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-text">校园活动集散平台</span>
        </div>
        <p class="logo-subtitle">发现活动，参与活动，连接校园</p>
      </div>
      
      <nav class="sidebar-nav">
        <ul class="nav-list">
          <li class="nav-item" @click="goToHome">
            <span class="nav-icon">🏠</span>
            <span class="nav-text">首页</span>
          </li>
          <li class="nav-item" @click="goToHome">
            <span class="nav-icon">🔍</span>
            <span class="nav-text">发现活动</span>
          </li>
          <li class="nav-item" @click="goToMyActivities">
            <span class="nav-icon">📋</span>
            <span class="nav-text">我的活动</span>
          </li>
          <li class="nav-item" @click="goToMyRegistrations">
            <span class="nav-icon">✓</span>
            <span class="nav-text">我的报名</span>
          </li>
        </ul>
      </nav>
      
      <div class="sidebar-footer">
        <button class="publish-btn" @click="goToHome">
          <span class="publish-icon">🏠</span>
          <span class="publish-text">返回首页</span>
        </button>
      </div>
    </aside>

    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 顶部搜索栏 -->
      <header class="top-header">
        <div class="search-box">
          <input type="text" placeholder="搜索活动、关键词" class="search-input">
          <button class="search-btn">搜索</button>
        </div>
        <div class="header-actions">
          <div class="user-info" v-if="isLoggedIn" @click="toggleUserMenu">
            <span class="user-avatar">👤</span>
            <span class="user-name">{{ userName }}</span>
            <span class="menu-arrow">▼</span>
            <!-- 下拉菜单 -->
            <div v-if="showUserMenu" class="user-menu">
              <div class="menu-item" @click.stop="goToProfile">
                <span class="menu-icon">👤</span>
                <span>个人中心</span>
              </div>
              <div class="menu-item" @click.stop="logout">
                <span class="menu-icon">🚪</span>
                <span>退出登录</span>
              </div>
            </div>
          </div>
          <router-link to="/auth" class="login-link" v-else>登录/注册</router-link>
        </div>
      </header>

      <!-- 编辑活动表单 -->
      <section class="edit-section">
        <div class="section-title-row">
          <h1>编辑活动</h1>
          <button class="back-btn" @click="goToMyActivities">← 返回我的活动</button>
        </div>
        
        <form @submit.prevent="updateActivity" class="edit-form" v-if="activity">
          <div class="form-card">
            <h3 class="form-title">基本信息</h3>
            
            <div class="form-group">
              <label for="title">活动标题</label>
              <input 
                type="text" 
                id="title" 
                v-model="activity.title" 
                required 
                placeholder="请输入活动标题"
                class="form-input"
              >
            </div>
            
            <div class="form-group">
              <label for="description">活动描述</label>
              <textarea 
                id="description" 
                v-model="activity.description" 
                rows="4" 
                required 
                placeholder="请输入活动描述"
                class="form-textarea"
              ></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="type">活动类型</label>
                <select 
                  id="type" 
                  v-model="activity.type" 
                  required 
                  @change="handleTypeChange"
                  class="form-select"
                >
                  <option value="">请选择活动类型</option>
                  <option value="学习研讨">学习研讨</option>
                  <option value="体育健身">体育健身</option>
                  <option value="兴趣交流">兴趣交流</option>
                  <option value="文化艺术">文化艺术</option>
                  <option value="志愿服务">志愿服务</option>
                  <option value="职业发展">职业发展</option>
                  <option value="科技竞赛">科技竞赛</option>
                  <option value="创业">创业</option>
                  <option value="AI">AI</option>
                  <option value="学术科技">学术科技</option>
                  <option value="文体艺术">文体艺术</option>
                  <option value="志愿公益">志愿公益</option>
                  <option value="社团活动">社团活动</option>
                </select>
              </div>
              
              <div class="form-group" v-if="activity.type === '体育健身'">
                <label for="sportType">体育类型</label>
                <select 
                  id="sportType" 
                  v-model="activity.sportType" 
                  class="form-select"
                >
                  <option value="">请选择体育类型</option>
                  <option value="篮球">篮球</option>
                  <option value="足球">足球</option>
                  <option value="羽毛球">羽毛球</option>
                  <option value="乒乓球">乒乓球</option>
                  <option value="跑步">跑步</option>
                  <option value="游泳">游泳</option>
                  <option value="健身">健身</option>
                  <option value="瑜伽">瑜伽</option>
                  <option value="其他">其他</option>
                </select>
              </div>
            </div>
          </div>
          
          <div class="form-card">
            <h3 class="form-title">时间地点</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="startTime">开始时间</label>
                <input 
                  type="datetime-local" 
                  id="startTime" 
                  v-model="localStartTime" 
                  required 
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="endTime">结束时间</label>
                <input 
                  type="datetime-local" 
                  id="endTime" 
                  v-model="localEndTime" 
                  required 
                  class="form-input"
                >
              </div>
            </div>
            
            <div class="form-group">
              <label for="location">活动地点</label>
              <input 
                type="text" 
                id="location" 
                v-model="activity.location" 
                required 
                placeholder="请输入活动地点"
                class="form-input"
              >
            </div>
          </div>
          
          <div class="form-card">
            <h3 class="form-title">参与设置</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="maxParticipants">最大参与人数</label>
                <input 
                  type="number" 
                  id="maxParticipants" 
                  v-model="activity.maxParticipants" 
                  min="1" 
                  required 
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="fee">活动费用</label>
                <div class="fee-input-group">
                  <span class="fee-prefix">¥</span>
                  <input 
                    type="number" 
                    id="fee" 
                    v-model="activity.fee" 
                    min="0" 
                    step="0.01"
                    class="form-input fee-input"
                  >
                  <label class="checkbox-label inline">
                    <input type="checkbox" v-model="isFree" @change="toggleFree">
                    <span class="checkmark small"></span>
                    免费
                  </label>
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <label for="requirements">参与要求</label>
              <textarea 
                id="requirements" 
                v-model="activity.requirements" 
                rows="3" 
                placeholder="请输入参与要求（可选）"
                class="form-textarea"
              ></textarea>
            </div>
          </div>
          
          <div class="form-card">
            <h3 class="form-title">联系方式</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="contactName">联系人</label>
                <input 
                  type="text" 
                  id="contactName" 
                  v-model="activity.contactName" 
                  required 
                  placeholder="请输入联系人姓名"
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="contactPhone">联系电话</label>
                <input 
                  type="tel" 
                  id="contactPhone" 
                  v-model="activity.contactPhone" 
                  required 
                  placeholder="请输入联系电话"
                  class="form-input"
                >
              </div>
            </div>
            
            <div class="form-group">
              <label for="contactEmail">联系邮箱</label>
              <input 
                type="email" 
                id="contactEmail" 
                v-model="activity.contactEmail" 
                placeholder="请输入联系邮箱（可选）"
                class="form-input"
              >
            </div>
          </div>
          
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="goToMyActivities">取消</button>
            <button type="submit" class="btn btn-primary">保存修改</button>
          </div>
        </form>
      </section>
    </main>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'EditActivity',
  data() {
    return {
      activity: null,
      localStartTime: '',
      localEndTime: '',
      isFree: false,
      showUserMenu: false
    };
  },
  computed: {
    isLoggedIn() {
      return localStorage.getItem('user') !== null;
    },
    userName() {
      const user = localStorage.getItem('user');
      if (!user) return '';
      try {
        const userData = JSON.parse(user);
        return userData.name || userData.username || '用户';
      } catch (error) {
        return '用户';
      }
    }
  },
  mounted() {
    if (!this.isLoggedIn) {
      alert('请先登录');
      this.$router.push('/auth');
      return;
    }
    this.fetchActivity();
  },
  methods: {
    async fetchActivity() {
      const activityId = this.$route.params.id;
      try {
        const response = await axios.get(`/api/activities/${activityId}`);
        this.activity = response.data;
        
        // 转换时间格式
        if (this.activity.startTime) {
          this.localStartTime = new Date(this.activity.startTime).toISOString().slice(0, 16);
        }
        if (this.activity.endTime) {
          this.localEndTime = new Date(this.activity.endTime).toISOString().slice(0, 16);
        }
        
        this.isFree = this.activity.fee === 0 || !this.activity.fee;
      } catch (error) {
        alert(error.response?.data?.message || '获取活动失败');
        this.$router.push('/my-activities');
      }
    },
    
    handleTypeChange() {
      if (this.activity.type !== '体育健身') {
        this.activity.sportType = '';
      }
    },
    
    toggleFree() {
      if (this.isFree) {
        this.activity.fee = 0;
      }
    },
    
    async updateActivity() {
      if (this.activity.type === '体育健身' && !this.activity.sportType) {
        alert('请选择体育类型');
        return;
      }
      
      const activityData = {
        ...this.activity,
        startTime: new Date(this.localStartTime).toISOString(),
        endTime: new Date(this.localEndTime).toISOString()
      };
      
      try {
        await axios.put(`/api/activities/${this.activity._id}`, activityData);
        alert('活动更新成功！');
        this.$router.push('/my-activities');
      } catch (error) {
        alert(error.response?.data?.message || '更新失败');
      }
    },
    
    goToHome() {
      this.$router.push('/');
    },
    
    goToMyActivities() {
      this.$router.push('/my-activities');
    },
    goToMyRegistrations() {
      this.$router.push('/my-registrations');
    },
    
    toggleUserMenu() {
      this.showUserMenu = !this.showUserMenu;
    },
    goToProfile() {
      this.showUserMenu = false;
      this.$router.push('/profile');
    },
    logout() {
      this.showUserMenu = false;
      localStorage.removeItem('user');
      alert('退出登录成功');
      this.$router.push('/');
    }
  }
};
</script>

<style scoped>
/* 整体布局 */
.edit-container {
  display: flex;
  min-height: 100vh;
  background: #f0f2f5;
}

/* 侧边栏 */
.sidebar {
  width: 240px;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  color: white;
  display: flex;
  flex-direction: column;
  padding: 24px 0;
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  z-index: 100;
}

.sidebar-header {
  padding: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 24px;
  text-align: center;
}

.logo {
  margin-bottom: 12px;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: white;
  line-height: 1.4;
}

.logo-subtitle {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.6;
  margin: 0;
  padding: 0;
}

.sidebar-nav {
  flex: 1;
  padding: 0 12px;
}

.nav-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 10px;
  cursor: pointer;
  margin-bottom: 6px;
  transition: all 0.3s ease;
  color: rgba(255, 255, 255, 0.7);
}

.nav-item:hover {
  background: rgba(76, 175, 80, 0.2);
  color: white;
}

.nav-icon {
  font-size: 20px;
}

.nav-text {
  font-size: 15px;
  font-weight: 500;
}

.sidebar-footer {
  padding: 0 12px;
}

.publish-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.publish-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
}

.publish-icon {
  font-size: 18px;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  margin-left: 240px;
  min-height: 100vh;
}

/* 顶部搜索栏 */
.top-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 32px;
  background: white;
  border-bottom: 1px solid #e8e8e8;
  position: sticky;
  top: 0;
  z-index: 50;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 0;
}

.search-input {
  width: 450px;
  padding: 14px 20px;
  border: 2px solid #e0e0e0;
  border-radius: 12px 0 0 12px;
  font-size: 15px;
  outline: none;
  transition: all 0.3s ease;
  background: #f5f7fa;
}

.search-input:focus {
  border-color: #4CAF50;
  background: white;
}

.search-btn {
  padding: 14px 28px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 0 12px 12px 0;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.search-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.action-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 20px;
  transition: all 0.3s ease;
  position: relative;
}

.action-btn:hover {
  background: #e8f5e9;
}

.notification-btn::after {
  content: '';
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  background: #f44336;
  border-radius: 50%;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  border-radius: 50%;
  font-size: 20px;
}

.user-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.menu-arrow {
  font-size: 12px;
  color: #999;
  margin-left: 5px;
}

.user-info {
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 20px;
  transition: background 0.3s ease;
  position: relative;
}

.user-info:hover {
  background: rgba(0, 0, 0, 0.05);
}

.user-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  min-width: 160px;
  z-index: 1000;
  overflow: hidden;
}

.user-menu .menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.3s ease;
  color: #333;
}

.user-menu .menu-item:hover {
  background: #f5f5f5;
}

.user-menu .menu-icon {
  font-size: 16px;
}

.login-link {
  color: #4CAF50;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
}

.login-link:hover {
  text-decoration: underline;
}

/* 编辑活动区域 */
.edit-section {
  padding: 32px;
  max-width: 800px;
  margin: 0 auto;
}

.section-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.section-title-row h1 {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0;
}

.back-btn {
  padding: 10px 20px;
  background: #f0f2f5;
  color: #333;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: #e8f5e9;
  color: #4CAF50;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
}

.form-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.form-group {
  margin-bottom: 20px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-textarea {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition: all 0.3s ease;
  box-sizing: border-box;
  resize: vertical;
}

.form-textarea:focus {
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-select {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition: all 0.3s ease;
  box-sizing: border-box;
  background: white;
  cursor: pointer;
}

.form-select:focus {
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.fee-input-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.fee-prefix {
  font-size: 18px;
  font-weight: 600;
  color: #4CAF50;
}

.fee-input {
  flex: 1;
}

.checkbox-label.inline {
  margin-bottom: 0;
}

.checkmark.small {
  width: 16px;
  height: 16px;
}

.form-actions {
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  padding-top: 16px;
}

.btn {
  padding: 14px 32px;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
}

.btn-secondary {
  background: #f0f2f5;
  color: #666;
}

.btn-secondary:hover {
  background: #e8e8e8;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .sidebar {
    display: none;
  }
  
  .main-content {
    margin-left: 0;
  }
  
  .search-input {
    width: 250px;
  }
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .edit-section {
    padding: 20px;
  }
  
  .section-title-row h1 {
    font-size: 24px;
  }
}
</style>