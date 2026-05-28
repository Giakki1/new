<template>
  <div class="my-registrations-container">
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
          <li class="nav-item active">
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

      <!-- 我的报名区域 -->
      <section class="registrations-section">
        <div class="section-header">
          <h2 class="section-title">我的报名</h2>
          <div class="filter-tabs">
            <button 
              v-for="tab in filterTabs" 
              :key="tab.value"
              :class="['filter-tab', { active: currentFilter === tab.value }]"
              @click="currentFilter = tab.value"
            >
              {{ tab.label }}
            </button>
          </div>
        </div>

        <!-- 报名列表 -->
        <div v-if="registrations.length > 0" class="registrations-grid">
          <div 
            v-for="activity in filteredRegistrations" 
            :key="activity._id" 
            class="registration-card"
          >
            <span :class="['card-badge', getStatusBadgeClass(activity.status)]">{{ getStatusText(activity.status) }}</span>
            <div class="card-image">
              <img :src="activity.image || '/default-activity.jpg'" alt="活动图片" class="activity-img">
            </div>
            <div class="card-content">
              <div class="card-tags">
                <span class="tag type-tag">{{ activity.type }}</span>
              </div>
              <h3 class="activity-title">{{ activity.title }}</h3>
              <p class="activity-desc">{{ activity.description }}</p>
              <div class="activity-meta">
                <span class="meta-item">📅 {{ activity.date }} {{ activity.time }}</span>
                <span class="meta-item">📍 {{ activity.location }}</span>
              </div>
              <div class="activity-footer">
                <div class="participants-bar">
                  <div class="avatars">
                    <span class="mini-avatar">👤</span>
                  </div>
                  <span class="participant-count">{{ activity.participants?.length || 0 }}/{{ activity.maxParticipants }}</span>
                </div>
                <span class="activity-fee">{{ activity.fee === 0 ? '免费' : activity.fee + '元' }}</span>
              </div>
              <div class="card-actions">
                <button class="action-btn view-btn" @click="goToActivityDetail(activity._id)">查看详情</button>
                <button 
                  class="action-btn cancel-btn" 
                  @click="cancelRegistration(activity._id)"
                  v-if="activity.status === 'upcoming'"
                >取消报名</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
          <div class="empty-icon">📝</div>
          <h3>暂无报名记录</h3>
          <p>您还没有报名任何活动</p>
          <button class="btn primary-btn" @click="goToHome">去发现活动</button>
        </div>
      </section>
    </main>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'MyRegistrations',
  data() {
    return {
      registrations: [],
      currentFilter: 'all',
      filterTabs: [
        { label: '全部', value: 'all' },
        { label: '未开始', value: 'upcoming' },
        { label: '进行中', value: 'ongoing' },
        { label: '已结束', value: 'ended' }
      ],
      isLoggedIn: false,
      userName: '',
      showUserMenu: false
    };
  },
  computed: {
    filteredRegistrations() {
      if (this.currentFilter === 'all') {
        return this.registrations;
      }
      return this.registrations.filter(r => r.status === this.currentFilter);
    }
  },
  mounted() {
    this.checkLogin();
    if (this.isLoggedIn) {
      this.fetchRegistrations();
    }
  },
  methods: {
    checkLogin() {
      const user = localStorage.getItem('user');
      if (user) {
        this.isLoggedIn = true;
        this.userName = JSON.parse(user).name || '用户';
      }
    },
    async fetchRegistrations() {
      const user = JSON.parse(localStorage.getItem('user'));
      const userId = user?.id || user?._id;
      if (!userId) return;

      try {
        const response = await axios.get(`/api/activities/participant/${userId}`);
        this.registrations = response.data;
      } catch (error) {
        console.error('获取报名活动失败:', error);
      }
    },
    async cancelRegistration(activityId) {
      const user = JSON.parse(localStorage.getItem('user'));
      const userId = user?.id || user?._id;
      
      try {
        await axios.post(`/api/activities/${activityId}/leave`, { userId });
        this.registrations = this.registrations.filter(r => r._id !== activityId);
      } catch (error) {
        console.error('取消报名失败:', error);
      }
    },
    getStatusText(status) {
      const statusMap = {
        upcoming: '未开始',
        ongoing: '进行中',
        ended: '已结束'
      };
      return statusMap[status] || status;
    },
    getStatusBadgeClass(status) {
      const classMap = {
        upcoming: 'badge-pending',
        ongoing: 'badge-active',
        ended: 'badge-ended'
      };
      return classMap[status] || 'badge-pending';
    },
    goToHome() {
      this.$router.push('/');
    },
    goToMyActivities() {
      this.$router.push('/my-activities');
    },
    goToCreate() {
      this.$router.push('/create');
    },
    goToProfile() {
      this.showUserMenu = false;
      this.$router.push('/profile');
    },
    goToActivityDetail(activityId) {
      this.$router.push(`/activity/${activityId}`);
    },
    logout() {
      localStorage.removeItem('user');
      this.isLoggedIn = false;
      this.userName = '';
      this.showUserMenu = false;
      this.$router.push('/auth');
    },
    toggleUserMenu() {
      this.showUserMenu = !this.showUserMenu;
    }
  }
};
</script>

<style scoped>
/* 整体布局 */
.my-registrations-container {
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

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 20px;
  transition: background 0.3s ease;
  position: relative;
}

.user-info:hover {
  background: rgba(0, 0, 0, 0.05);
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

.registrations-section {
  padding: 32px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.section-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0;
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

.registrations-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.registration-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  position: relative;
}

.registration-card:hover {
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

.card-actions {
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

.cancel-btn {
  background: #ffebee;
  color: #c62828;
}

.cancel-btn:hover {
  background: #ffcdd2;
}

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
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.empty-state p {
  font-size: 14px;
  color: #999;
  margin: 0 0 24px 0;
}

.primary-btn {
  padding: 12px 32px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.primary-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
}
</style>