<template>
  <div class="activity-detail-container">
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
          <li class="nav-item" @click="checkLoginAndNavigate('/my-activities')">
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
        <button class="publish-btn" @click="checkLoginAndNavigate('/create')">
          <span class="publish-icon">📤</span>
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
            <span class="user-name">{{ currentUser.name || '用户' }}</span>
          </div>
          <router-link to="/auth" class="login-link" v-else>登录/注册</router-link>
          <button @click="logout" class="logout-btn" v-if="isLoggedIn">退出</button>
        </div>
      </header>

      <!-- 内容区域 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="error" class="error-container">
        <div class="error-icon">❌</div>
        <p>{{ error }}</p>
        <button @click="fetchActivity" class="btn">重试</button>
      </div>
      
      <div v-else-if="activity">
        <!-- 活动头部 -->
        <div class="activity-header">
          <div class="header-bg">
            <img :src="getActivityImage(activity)" :alt="activity.title">
            <div class="header-overlay">
              <div class="header-content">
                <span :class="['status-badge', getStatusClass(activity)]">{{ getActivityStatus(activity) }}</span>
                <h1 class="activity-title">{{ activity.title }}</h1>
                <span class="activity-category">{{ activity.type }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 活动信息 -->
        <div class="activity-info-section">
          <div class="container">
            <div class="info-grid">
              <div class="info-main">
                <div class="info-card">
                  <h3>📋 活动信息</h3>
                  <div class="info-list">
                    <div class="info-item">
                      <span class="info-label">开始时间</span>
                      <span class="info-value">{{ formatDateTime(activity.startTime) }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">结束时间</span>
                      <span class="info-value">{{ formatDateTime(activity.endTime) }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">活动地点</span>
                      <span class="info-value">{{ activity.location }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">参与人数</span>
                      <span class="info-value">{{ activity.participants.length }} / {{ activity.maxParticipants }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">活动费用</span>
                      <span class="info-value fee-value">{{ activity.fee ? '¥' + activity.fee.toFixed(2) : '免费' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">组织者</span>
                      <span class="info-value">{{ activity.organizer ? activity.organizer.name : '未知' }}</span>
                    </div>
                  </div>
                </div>

                <div class="detail-card">
                  <h3>📝 活动详情</h3>
                  <div class="detail-content">
                    {{ activity.description }}
                  </div>
                </div>
              </div>

              <div class="info-sidebar">
                <div class="action-card">
                  <div class="action-price">
                    <span class="price-label">活动费用</span>
                    <span class="price-value">{{ activity.fee ? '¥' + activity.fee.toFixed(2) : '免费' }}</span>
                  </div>
                  <button 
                    v-if="!isParticipant" 
                    @click="joinActivity" 
                    :disabled="getActivityStatus(activity) === '已结束'"
                    class="action-btn join-btn"
                  >
                    {{ getActivityStatus(activity) === '已结束' ? '活动已结束' : '立即报名' }}
                  </button>
                  <button 
                    v-else 
                    @click="leaveActivity" 
                    class="action-btn leave-btn"
                  >
                    取消报名
                  </button>
                  <div class="action-tips">
                    <p>• 报名后请准时参加</p>
                    <p>• 如有疑问请联系组织者</p>
                  </div>
                </div>

                <div class="progress-card">
                  <h4>报名进度</h4>
                  <div class="progress-bar">
                    <div 
                      class="progress-fill" 
                      :style="{ width: participationPercentage + '%' }"
                    ></div>
                  </div>
                  <span class="progress-text">{{ activity.participants.length }} / {{ activity.maxParticipants }} 人已报名</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 参与者列表 -->
        <div class="participants-section">
          <div class="container">
            <h3>👥 参与者</h3>
            <div class="participants-grid">
              <div 
                v-for="participant in activity.participants" 
                :key="participant._id" 
                class="participant-card"
              >
                <div class="participant-avatar">
                  <span>{{ participant.name.charAt(0) }}</span>
                </div>
                <div class="participant-info">
                  <h4>{{ participant.name }}</h4>
                  <p>{{ participant.studentId }}</p>
                </div>
              </div>
              <div v-if="activity.participants.length === 0" class="empty-participants">
                <div class="empty-icon">👤</div>
                <p>暂无参与者</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-else class="error-container">
        <div class="error-icon">🔍</div>
        <p>活动不存在</p>
        <router-link to="/" class="btn">返回首页</router-link>
      </div>
    </main>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'ActivityDetail',
  data() {
    return {
      activity: null,
      loading: true,
      error: null
    };
  },
  computed: {
    currentUserId() {
      const user = localStorage.getItem('user');
      if (!user) return null;
      try {
        const userData = JSON.parse(user);
        return userData._id;
      } catch (error) {
        return null;
      }
    },
    currentUser() {
      const user = localStorage.getItem('user');
      if (!user) return { name: '' };
      try {
        return JSON.parse(user);
      } catch (error) {
        return { name: '' };
      }
    },
    isLoggedIn() {
      return localStorage.getItem('user') !== null;
    },
    isAdmin() {
      const user = localStorage.getItem('user');
      if (!user) return false;
      try {
        const userData = JSON.parse(user);
        return userData.isAdmin === true;
      } catch (error) {
        return false;
      }
    },
    isParticipant() {
      if (!this.activity || !this.activity.participants || !this.currentUserId) return false;
      return this.activity.participants.some(p => {
        const participantId = typeof p._id === 'object' ? p._id.toString() : p._id;
        return participantId === this.currentUserId;
      });
    },
    participationPercentage() {
      if (!this.activity) return 0;
      return Math.round((this.activity.participants.length / this.activity.maxParticipants) * 100);
    }
  },

  mounted() {
    this.fetchActivity();
  },
  methods: {
    getActivityStatus(activity) {
      const now = new Date();
      const startTime = new Date(activity.startTime);
      const endTime = new Date(activity.endTime);
      
      if (now < startTime) {
        return '未开始';
      } else if (now >= startTime && now <= endTime) {
        return '进行中';
      } else {
        return '已结束';
      }
    },
    getStatusClass(activity) {
      const status = this.getActivityStatus(activity);
      if (status === '进行中') return 'status-active';
      if (status === '未开始') return 'status-pending';
      return 'status-ended';
    },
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
        'AI': 'artificial%20intelligence%20workshop'
      };
      const prompt = prompts[activity.type] || 'campus%20activity';
      return `${baseUrl}${prompt}&size=1024x576`;
    },
    async fetchActivity() {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get(`/api/activities/${this.$route.params.id}`);
        this.activity = response.data;
      } catch (error) {
        console.error('获取活动详情失败:', error);
        this.error = '获取活动详情失败，请重试';
      } finally {
        this.loading = false;
      }
    },
    async joinActivity() {
      if (!this.currentUserId) {
        alert('请先登录');
        this.$router.push('/auth');
        return;
      }
      try {
        const response = await axios.post(`/api/activities/${this.$route.params.id}/join`, {
          userId: this.currentUserId
        });
        this.activity = response.data;
        alert('报名成功');
      } catch (error) {
        console.error('报名失败:', error);
        if (error.response && error.response.data) {
          alert('报名失败: ' + error.response.data.message);
        } else {
          alert('报名失败，请重试');
        }
      }
    },
    async leaveActivity() {
      if (!this.currentUserId) {
        alert('请先登录');
        this.$router.push('/auth');
        return;
      }
      try {
        const response = await axios.post(`/api/activities/${this.$route.params.id}/leave`, {
          userId: this.currentUserId
        });
        this.activity = response.data;
        alert('取消报名成功');
      } catch (error) {
        console.error('取消报名失败:', error);
        if (error.response && error.response.data) {
          alert('取消报名失败: ' + error.response.data.message);
        } else {
          alert('取消报名失败，请重试');
        }
      }
    },
    formatDateTime(dateString) {
      const date = new Date(dateString);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    },
    logout() {
      localStorage.removeItem('user');
      this.$router.push('/auth');
    },
    checkLoginAndNavigate(path) {
      if (!this.isLoggedIn) {
        alert('请先登录');
        this.$router.push('/auth');
      } else {
        this.$router.push(path);
      }
    },
    goToHome() {
      this.$router.push('/');
    },
    goToMyRegistrations() {
      this.$router.push('/my-registrations');
    }
  }
};
</script>

<style scoped>
/* 整体布局 */
.activity-detail-container {
  display: flex;
  min-height: 100vh;
  background: #f5f7fa;
}

/* 侧边栏 */
.sidebar {
  width: 220px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-right: 1px solid #e9ecef;
  display: flex;
  flex-direction: column;
  padding: 20px 0;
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
  padding: 0 10px;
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
  padding: 12px 16px;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 4px;
  transition: all 0.3s ease;
  color: #666;
}

.nav-item:hover {
  background: #e8f5e9;
  color: #4CAF50;
}

.nav-icon {
  font-size: 18px;
}

.nav-text {
  font-size: 14px;
  font-weight: 500;
}

.sidebar-footer {
  padding: 0 10px;
}

.publish-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.publish-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.publish-icon {
  font-size: 16px;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* 顶部搜索栏 */
.top-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e9ecef;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 0;
}

.search-input {
  width: 400px;
  padding: 12px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px 0 0 8px;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.search-input:focus {
  border-color: #4CAF50;
}

.search-btn {
  padding: 12px 24px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.search-btn:hover {
  background: #45a049;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.action-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: #e8f5e9;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e8f5e9;
  border-radius: 50%;
  font-size: 18px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.login-link {
  color: #4CAF50;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
}

.login-link:hover {
  text-decoration: underline;
}

.logout-btn {
  padding: 8px 16px;
  background: rgba(244, 67, 54, 0.1);
  color: #f44336;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: rgba(244, 67, 54, 0.2);
}

/* 加载和错误状态 */
.loading-container,
.error-container {
  text-align: center;
  padding: 100px 20px;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4CAF50;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.error-container p {
  font-size: 18px;
  color: #666;
  margin-bottom: 20px;
}

/* 活动详情容器 */
.activity-detail-container {
  padding-bottom: 60px;
}

/* 活动头部 */
.activity-header {
  margin-bottom: 40px;
}

.header-bg {
  position: relative;
  height: 400px;
  overflow: hidden;
}

.header-bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.header-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.7));
  display: flex;
  align-items: flex-end;
}

.header-content {
  padding: 40px 60px;
  color: white;
}

.status-badge {
  display: inline-block;
  font-size: 12px;
  padding: 6px 14px;
  border-radius: 20px;
  font-weight: 500;
  margin-bottom: 12px;
}

.status-pending {
  background: rgba(255, 152, 0, 0.9);
  color: white;
}

.status-active {
  background: rgba(76, 175, 80, 0.9);
  color: white;
}

.status-ended {
  background: rgba(150, 150, 150, 0.9);
  color: white;
}

.activity-title {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 8px;
}

.activity-category {
  font-size: 16px;
  opacity: 0.9;
}

/* 活动信息区域 */
.activity-info-section {
  padding: 40px 0;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 30px;
}

.info-card,
.detail-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.info-card h3,
.detail-card h3 {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 14px;
  color: #888;
}

.info-value {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.fee-value {
  color: #4CAF50;
}

.detail-content {
  font-size: 15px;
  line-height: 1.8;
  color: #555;
}

/* 侧边栏 */
.info-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.action-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.action-price {
  text-align: center;
  margin-bottom: 20px;
}

.price-label {
  display: block;
  font-size: 14px;
  color: #888;
  margin-bottom: 8px;
}

.price-value {
  display: block;
  font-size: 32px;
  font-weight: 700;
  color: #4CAF50;
}

.action-btn {
  width: 100%;
  padding: 15px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 16px;
}

.join-btn {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
}

.join-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(76, 175, 80, 0.3);
}

.join-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.leave-btn {
  background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
  color: white;
}

.leave-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(244, 67, 54, 0.3);
}

.action-tips {
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.action-tips p {
  font-size: 13px;
  color: #888;
  margin-bottom: 6px;
}

.action-tips p:last-child {
  margin-bottom: 0;
}

/* 进度卡片 */
.progress-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.progress-card h4 {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.progress-bar {
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 13px;
  color: #666;
}

/* 参与者列表 */
.participants-section {
  padding: 40px 0;
}

.participants-section h3 {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 24px;
}

.participants-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.participant-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.participant-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.participant-avatar {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
}

.participant-info h4 {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 2px;
}

.participant-info p {
  font-size: 13px;
  color: #888;
}

.empty-participants {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-participants p {
  font-size: 15px;
  color: #888;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-container {
    padding: 0 16px;
  }
  
  .navbar-menu {
    display: none;
  }
  
  .header-bg {
    height: 280px;
  }
  
  .header-content {
    padding: 24px;
  }
  
  .activity-title {
    font-size: 28px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .info-sidebar {
    order: -1;
  }
  
  .participants-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  }
}
</style>
