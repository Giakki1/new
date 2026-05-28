<template>
  <div class="home-container">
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
          <li class="nav-item active">
            <span class="nav-icon">🏠</span>
            <span class="nav-text">首页</span>
          </li>
          <li class="nav-item" @click="checkLoginAndNavigate('/create')">
            <span class="nav-icon">🔍</span>
            <span class="nav-text">发现活动</span>
          </li>
          <li class="nav-item" @click="checkLoginAndNavigate('/my-activities')">
            <span class="nav-icon">📋</span>
            <span class="nav-text">我的活动</span>
          </li>
          <li class="nav-item" @click="checkLoginAndNavigate('/my-registrations')">
            <span class="nav-icon">✓</span>
            <span class="nav-text">我的报名</span>
          </li>
        </ul>
      </nav>
      
      <div class="sidebar-footer">
        <button class="publish-btn" @click="checkLoginAndNavigate('/create')">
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
          <input type="text" v-model="searchKeyword" placeholder="搜索活动、地点、发起者、类型" class="search-input">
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

      <!-- 横幅区域 -->
      <section class="hero-section">
        <div class="hero-container">
          <div class="hero-content">
          </div>
        </div>
      </section>

      <!-- 快速统计 -->
      <section class="stats-section">
        <div class="stats-container">
          <div class="stat-item">
            <span class="stat-icon">🎉</span>
            <div class="stat-info">
              <span class="stat-value">{{ activityCount }}</span>
              <span class="stat-label">活动总数</span>
            </div>
          </div>
          <div class="stat-item">
            <span class="stat-icon">👥</span>
            <div class="stat-info">
              <span class="stat-value">{{ participantCount }}</span>
              <span class="stat-label">参与人数</span>
            </div>
          </div>

        </div>
      </section>

      <!-- 分类标签区域 -->
      <section class="categories-section">
        <div class="section-header">
          <h2 class="section-title">活动分类</h2>
          <a href="#" class="view-all">查看全部 →</a>
        </div>
        <div class="categories-grid">
          <div 
            v-for="category in categories" 
            :key="category.name" 
            class="category-card"
            :class="{ active: selectedCategory === category.name }"
            @click="selectCategory(category.name)"
          >
            <div class="category-icon-wrapper">
              <span class="category-icon">{{ category.icon }}</span>
            </div>
            <span class="category-name">{{ category.name }}</span>
            <span class="category-count">{{ getCategoryCount(category.name) }}个活动</span>
          </div>
        </div>
      </section>

      <!-- 活动推荐区域 -->
      <section class="activities-section">
        <div class="section-header">
          <h2 class="section-title">热门活动</h2>
          <div class="tabs">
            <span class="tab" :class="{ active: activeTab === 'hot' }" @click="activeTab = 'hot'">🔥 热门</span>
            <span class="tab" :class="{ active: activeTab === 'new' }" @click="activeTab = 'new'">✨ 最新</span>
            <span class="tab" :class="{ active: activeTab === 'near' }" @click="activeTab = 'near'">📍 即将开始</span>
          </div>
        </div>
        
        <div class="activities-grid">
          <div 
            v-for="activity in displayActivities" 
            :key="activity._id" 
            class="activity-card"
            @click="goToActivity(activity._id)"
          >
            <div class="card-badge" :class="getActivityStatusClass(activity)">{{ getActivityStatus(activity) }}</div>
            <div class="card-image">
              <img :src="getActivityImage(activity)" :alt="activity.title" class="activity-img">
            </div>
            <div class="card-content">
              <div class="card-tags">
                <span class="tag type-tag">{{ activity.type }}</span>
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
            </div>
          </div>
        </div>
      </section>

    </main>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Home',
  data() {
    return {
      activities: [],
      selectedCategory: '全部活动',
      activeTab: 'hot',
      showUserMenu: false,
      categories: [
        { name: '全部活动', icon: '📋' },
        { name: '学习研讨', icon: '📚' },
        { name: '体育健身', icon: '⚽' },
        { name: '兴趣交流', icon: '🎨' },
        { name: '文化艺术', icon: '🎭' },
        { name: '志愿服务', icon: '🤝' },
        { name: '职业发展', icon: '💼' },
        { name: '科技竞赛', icon: '🔬' }
      ],
      communities: [
        { name: '编程俱乐部', icon: '💻', desc: '代码爱好者的聚集地', members: '328' },
        { name: '音乐社团', icon: '🎵', desc: '热爱音乐，分享快乐', members: '256' },
        { name: '户外运动社', icon: '⛰️', desc: '探索自然，挑战自我', members: '189' },
        { name: '读书协会', icon: '📖', desc: '阅读经典，交流思想', members: '167' }
      ],
      searchKeyword: ''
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
    activityCount() {
      return this.activities.length || '0';
    },
    participantCount() {
      if (!this.activities || !Array.isArray(this.activities)) {
        return '0';
      }
      return this.activities.reduce((sum, act) => sum + (act.participants?.length || 0), 0) || '0';
    },
    filteredActivities() {
      if (!this.activities || !Array.isArray(this.activities)) {
        return [];
      }
      let filtered = this.activities.filter(activity => {
        const status = this.getActivityStatus(activity);
        return status !== '已结束';
      });
      
      if (this.selectedCategory !== '全部活动') {
        filtered = filtered.filter(activity => activity.type === this.selectedCategory);
      }
      
      if (this.searchKeyword.trim()) {
        const keyword = this.searchKeyword.toLowerCase().trim();
        filtered = filtered.filter(activity => {
          const title = (activity.title || '').toLowerCase();
          const location = (activity.location || '').toLowerCase();
          const organizer = (activity.organizer || '').toLowerCase();
          const type = (activity.type || '').toLowerCase();
          const description = (activity.description || '').toLowerCase();
          
          return title.includes(keyword) ||
                 location.includes(keyword) ||
                 organizer.includes(keyword) ||
                 type.includes(keyword) ||
                 description.includes(keyword);
        });
      }
      
      return filtered;
    },
    displayActivities() {
      let activities = [...this.filteredActivities];
      
      if (this.activeTab === 'hot') {
        activities.sort((a, b) => {
          const participantsA = a.participants ? a.participants.length : 0;
          const participantsB = b.participants ? b.participants.length : 0;
          return participantsB - participantsA;
        });
      } else if (this.activeTab === 'new') {
        activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (this.activeTab === 'near') {
        activities.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
      }
      
      return activities.slice(0, 8);
    }
  },
  mounted() {
    this.fetchActivities();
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
    getCategoryCount(categoryName) {
      if (categoryName === '全部活动') {
        return this.activities.filter(a => this.getActivityStatus(a) !== '已结束').length;
      }
      return this.activities.filter(a => a.type === categoryName && this.getActivityStatus(a) !== '已结束').length;
    },
    async fetchActivities() {
      try {
        const response = await axios.get('/api/activities');
        this.activities = response.data;
      } catch (error) {
        console.error('获取活动失败:', error);
      }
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
    checkLoginAndNavigate(path) {
      if (!this.isLoggedIn) {
        alert('请先登录');
        this.$router.push('/auth');
      } else {
        this.$router.push(path);
      }
    },
    selectCategory(category) {
      this.selectedCategory = category;
    },
    goToActivity(id) {
      this.$router.push(`/activity/${id}`);
    },
    toggleUserMenu() {
      console.log('toggleUserMenu called');
      this.showUserMenu = !this.showUserMenu;
      console.log('showUserMenu:', this.showUserMenu);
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
.home-container {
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
  position: relative;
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
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 20px;
  transition: background 0.3s ease;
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

/* 英雄区域 */
.hero-section {
  padding: 0;
  background: url('/mainPage.png') no-repeat center center;
  background-size: 100% auto;
  min-height: 250px;
}

.hero-container {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
}

.hero-content {
  flex: 1;
  color: #1e3a5f;
}

.hero-title {
  font-size: 48px;
  font-weight: 800;
  margin-bottom: 16px;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 18px;
  color: #2c5282;
  margin-bottom: 32px;
}

.hero-btn {
  padding: 16px 32px;
  background: white;
  color: #2b6cb0;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.hero-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(43, 108, 176, 0.3);
}

/* 统计区域 */
.stats-section {
  padding: 32px;
  background: white;
}

.stats-container {
  display: flex;
  gap: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.stat-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #f8fff9 0%, #e8f5e9 100%);
  border-radius: 14px;
}

.stat-icon {
  font-size: 36px;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #4CAF50;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

/* 分类区域 */
.categories-section {
  padding: 40px 32px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
}

.section-title {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
}

.view-all {
  font-size: 14px;
  color: #4CAF50;
  text-decoration: none;
  font-weight: 500;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  background: white;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  border-color: #4CAF50;
}

.category-card.active {
  background: linear-gradient(135deg, #f8fff9 0%, #e8f5e9 100%);
  border-color: #4CAF50;
}

.category-icon-wrapper {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  border-radius: 16px;
  margin-bottom: 12px;
}

.category-icon {
  font-size: 28px;
}

.category-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.category-count {
  font-size: 13px;
  color: #999;
}

/* 活动推荐区域 */
.activities-section {
  padding: 40px 32px;
  background: #f8f9fa;
}

.tabs {
  display: flex;
  gap: 20px;
}

.tab {
  font-size: 15px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 20px;
  transition: all 0.3s ease;
}

.tab:hover {
  background: #e8f5e9;
  color: #4CAF50;
}

.tab.active {
  background: #4CAF50;
  color: white;
}

.activities-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.activity-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
}

.activity-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.12);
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
  transition: transform 0.3s ease;
}

.activity-card:hover .activity-img {
  transform: scale(1.08);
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
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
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

/* 社团区域 */
.communities-section {
  padding: 40px 32px;
}

.communities-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.community-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  transition: all 0.3s ease;
  border: 2px solid #f0f0f0;
}

.community-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  border-color: #4CAF50;
}

.community-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.community-name {
  font-size: 17px;
  font-weight: 600;
  color: #333;
  margin-bottom: 6px;
}

.community-desc {
  font-size: 13px;
  color: #888;
  margin-bottom: 10px;
}

.community-members {
  font-size: 12px;
  color: #999;
  margin-bottom: 16px;
}

.join-community-btn {
  width: 100%;
  padding: 10px;
  background: #f0f2f5;
  color: #4CAF50;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.join-community-btn:hover {
  background: #4CAF50;
  color: white;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .sidebar {
    width: 200px;
  }
  
  .main-content {
    margin-left: 200px;
  }
  
  .activities-grid,
  .communities-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .categories-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .hero-image {
    width: 300px;
    height: 220px;
  }
  
  .hero-title {
    font-size: 32px;
  }
}

@media (max-width: 992px) {
  .sidebar {
    display: none;
  }
  
  .main-content {
    margin-left: 0;
  }
  
  .activities-grid,
  .communities-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stats-container {
    flex-wrap: wrap;
  }
  
  .stat-item {
    flex: calc(50% - 12px);
  }
  
  .hero-container {
    flex-direction: column;
    text-align: center;
  }
  
  .hero-content {
    margin-bottom: 24px;
  }
  
  .hero-image {
    width: 100%;
    max-width: 400px;
  }
}

@media (max-width: 768px) {
  .search-input {
    width: 250px;
  }
  
  .activities-grid,
  .communities-grid {
    grid-template-columns: 1fr;
  }
  
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-item {
    flex: 100%;
  }
  
  .hero-title {
    font-size: 28px;
  }
  
  .section-title {
    font-size: 20px;
  }
}
</style>