<template>
  <div class="my-activities-container">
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
          <li class="nav-item active">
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
        <button class="publish-btn" @click="goToCreate">
          <span class="publish-icon">✏️</span>
          <span class="publish-text">发布活动</span>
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

      <!-- 我的活动区域 -->
      <section class="my-activities-section">
        <div class="section-title-row">
          <h1>我的活动</h1>
          <button class="create-btn" @click="goToCreate">+ 发布活动</button>
        </div>
        
        <!-- 活动分类标签 -->
        <div class="filter-tabs">
          <span 
            class="filter-tab" 
            :class="{ active: activeFilter === 'all' }" 
            @click="activeFilter = 'all'"
          >全部</span>
          <span 
            class="filter-tab" 
            :class="{ active: activeFilter === 'pending' }" 
            @click="activeFilter = 'pending'"
          >未开始</span>
          <span 
            class="filter-tab" 
            :class="{ active: activeFilter === 'active' }" 
            @click="activeFilter = 'active'"
          >进行中</span>
          <span 
            class="filter-tab" 
            :class="{ active: activeFilter === 'ended' }" 
            @click="activeFilter = 'ended'"
          >已结束</span>
        </div>
        
        <!-- 活动列表 -->
        <div class="activities-list" v-if="filteredActivities.length > 0">
          <div 
            v-for="activity in filteredActivities" 
            :key="activity._id" 
            class="activity-card"
          >
            <div class="card-badge" :class="getActivityStatusClass(activity)">{{ getActivityStatus(activity) }}</div>
            <div class="card-image">
              <img :src="getActivityImage(activity)" :alt="activity.title" class="activity-img">
            </div>
            <div class="card-content">
              <div class="card-tags">
                <span class="tag type-tag">{{ activity.type }}</span>
                <span v-if="activity.sportType" class="tag sport-tag">{{ activity.sportType }}</span>
              </div>
              <h3 class="activity-title">{{ activity.title }}</h3>
              <p class="activity-desc">{{ activity.description }}</p>
              <div class="activity-meta">
                <span class="meta-item">⏰ {{ formatDate(activity.startTime) }}</span>
                <span class="meta-item">📍 {{ activity.location }}</span>
              </div>
              <div class="activity-footer">
                <div class="participants-bar">
                  <div class="avatars">
                    <span v-for="i in Math.min(4, activity.participants?.length || 0)" :key="i" class="mini-avatar">👤</span>
                  </div>
                  <span class="participant-count">{{ activity.participants?.length || 0 }}/{{ activity.maxParticipants }}</span>
                </div>
                <span class="activity-fee">{{ activity.fee ? '¥' + activity.fee : '免费' }}</span>
              </div>
              <div class="activity-actions">
                <router-link :to="`/activity/${activity._id}`" class="action-btn view-btn">查看详情</router-link>
                <button 
                  v-if="getActivityStatus(activity) === '未开始'" 
                  @click="editActivity(activity._id)" 
                  class="action-btn edit-btn"
                >修改</button>
                <button @click="deleteActivity(activity._id)" class="action-btn delete-btn">删除</button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div class="empty-state" v-else>
          <div class="empty-icon">📋</div>
          <h3>暂无活动</h3>
          <p>您还没有创建任何活动</p>
          <button class="btn btn-primary" @click="goToCreate">创建活动</button>
        </div>
      </section>
    </main>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'MyActivities',
  data() {
    return {
      myActivities: [],
      activeFilter: 'all',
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
    },
    filteredActivities() {
      if (this.activeFilter === 'all') {
        return this.myActivities;
      }
      
      return this.myActivities.filter(activity => {
        const status = this.getActivityStatus(activity);
        if (this.activeFilter === 'pending') return status === '未开始';
        if (this.activeFilter === 'active') return status === '进行中';
        if (this.activeFilter === 'ended') return status === '已结束';
        return true;
      });
    }
  },
  mounted() {
    if (!this.isLoggedIn) {
      alert('请先登录');
      this.$router.push('/auth');
      return;
    }
    this.fetchMyActivities();
  },
  methods: {
    getActivityImage(activity) {
      const baseUrl = 'https://neeko-copilot.bytedance.net/api/text2image?prompt=';
      const prompts = {
        '学习研讨': 'academic%20study%20group%20meeting%20campus',
        '体育健身': 'sports%20fitness%20campus%20activity',
        '兴趣交流': 'hobby%20club%20meeting%20campus',
        '文化艺术': 'cultural%20art%20performance%20campus',
        '志愿服务': 'volunteer%20service%20activity',
        '职业发展': 'career%20development%20seminar',
        '科技竞赛': 'tech%20competition%20hackathon',
        '创业': 'startup%20entrepreneurship%20meeting',
        'AI': 'artificial%20intelligence%20workshop',
        '学术科技': 'academic%20technology%20seminar',
        '文体艺术': 'cultural%20art%20performance',
        '志愿公益': 'volunteer%20public%20welfare',
        '社团活动': 'campus%20club%20activity'
      };
      const prompt = prompts[activity.type] || 'campus%20activity';
      return `${baseUrl}${prompt}&size=512x512`;
    },
    getActivityStatus(activity) {
      const now = new Date();
      const startTime = new Date(activity.startTime);
      const endTime = new Date(activity.endTime);
      
      if (now < startTime) return '未开始';
      if (now >= startTime && now <= endTime) return '进行中';
      return '已结束';
    },
    getActivityStatusClass(activity) {
      const status = this.getActivityStatus(activity);
      if (status === '进行中') return 'badge-active';
      if (status === '未开始') return 'badge-pending';
      return 'badge-ended';
    },
    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('zh-CN', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },
    async fetchMyActivities() {
      const user = JSON.parse(localStorage.getItem('user'));
      const userId = user?.id || user?._id;
      console.log('当前用户ID:', userId);
      console.log('用户数据:', user);
      if (!userId) {
        console.error('用户未登录');
        return;
      }
      try {
        const response = await axios.get(`/api/activities/organizer/${userId}`);
        console.log('API返回数据:', response.data);
        this.myActivities = response.data;
      } catch (error) {
        console.error('获取活动失败:', error);
        console.error('错误详情:', error.response?.data);
      }
    },
    async deleteActivity(id) {
      if (!confirm('确定要删除这个活动吗？')) return;
      
      try {
        await axios.delete(`/api/activities/${id}`);
        this.myActivities = this.myActivities.filter(activity => activity._id !== id);
        alert('删除成功');
      } catch (error) {
        alert(error.response?.data?.message || '删除失败');
      }
    },
    editActivity(id) {
      this.$router.push(`/edit/${id}`);
    },
    goToHome() {
      this.$router.push('/');
    },
    goToCreate() {
      this.$router.push('/create');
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
.my-activities-container {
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

.nav-item.active {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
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

/* 我的活动区域 */
.my-activities-section {
  padding: 32px;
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

.create-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.create-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
}

.filter-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  padding: 16px;
  background: white;
  border-radius: 12px;
}

.filter-tab {
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-tab:hover {
  background: #f8fff9;
  color: #4CAF50;
}

.filter-tab.active {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
}

/* 活动列表 */
.activities-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.activity-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  position: relative;
}

.activity-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.card-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  z-index: 1;
}

.badge-active {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
}

.badge-pending {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
  color: white;
}

.badge-ended {
  background: #999;
  color: white;
}

.card-image {
  height: 160px;
  overflow: hidden;
}

.activity-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-content {
  padding: 16px;
}

.card-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.tag {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
}

.type-tag {
  background: #e8f5e9;
  color: #4CAF50;
}

.sport-tag {
  background: #e3f2fd;
  color: #1976d2;
}

.activity-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.4;
}

.activity-desc {
  font-size: 13px;
  color: #888;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.activity-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}

.meta-item {
  font-size: 12px;
  color: #999;
}

.activity-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.participants-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatars {
  display: flex;
}

.mini-avatar {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e8f5e9;
  border-radius: 50%;
  font-size: 12px;
  margin-left: -6px;
  border: 2px solid white;
}

.mini-avatar:first-child {
  margin-left: 0;
}

.participant-count {
  font-size: 12px;
  color: #666;
}

.activity-fee {
  font-size: 15px;
  font-weight: 600;
  color: #4CAF50;
}

.activity-actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

.action-btn {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.view-btn {
  background: #f0f2f5;
  color: #333;
  text-decoration: none;
  text-align: center;
}

.view-btn:hover {
  background: #e8f5e9;
  color: #4CAF50;
}

.edit-btn {
  background: #e3f2fd;
  color: #1976d2;
}

.edit-btn:hover {
  background: #bbdefb;
}

.delete-btn {
  background: #ffebee;
  color: #c62828;
}

.delete-btn:hover {
  background: #ffcdd2;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 16px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.empty-state p {
  font-size: 14px;
  color: #888;
  margin-bottom: 24px;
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

/* 响应式设计 */
@media (max-width: 1200px) {
  .activities-list {
    grid-template-columns: repeat(2, 1fr);
  }
}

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
  .activities-list {
    grid-template-columns: 1fr;
  }
  
  .my-activities-section {
    padding: 20px;
  }
  
  .section-title-row h1 {
    font-size: 24px;
  }
}
</style>