<template>
  <div class="profile-container">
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

      <!-- 个人中心内容 -->
      <section class="profile-section">
        <!-- 用户信息卡片 -->
        <div class="user-info-card">
          <div class="avatar-section">
            <div class="avatar">👤</div>
            <div class="user-details">
              <h2>{{ userData.name || userData.username }}</h2>
              <p class="user-id">学号：{{ userData.studentId }}</p>
              <p class="user-email">邮箱：{{ userData.email }}</p>
            </div>
          </div>
          <div class="stats-row">
            <div class="stat-item">
              <span class="stat-value">{{ myActivitiesCount }}</span>
              <span class="stat-label">发布活动</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ participatedCount }}</span>
              <span class="stat-label">参与活动</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ favoritesCount }}</span>
              <span class="stat-label">收藏活动</span>
            </div>
          </div>
        </div>
        
        <!-- 标签页切换 -->
        <div class="tabs-container">
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'info' }" 
            @click="activeTab = 'info'"
          >基本信息</button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'password' }" 
            @click="activeTab = 'password'"
          >修改密码</button>
        </div>
        
        <!-- 基本信息表单 -->
        <div v-if="activeTab === 'info'" class="form-card">
          <h3 class="form-title">修改基本信息</h3>
          <form @submit.prevent="updateInfo" class="profile-form">
            <div class="form-row">
              <div class="form-group">
                <label for="name">姓名</label>
                <input 
                  type="text" 
                  id="name" 
                  v-model="userData.name" 
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="studentId">学号</label>
                <input 
                  type="text" 
                  id="studentId" 
                  v-model="userData.studentId" 
                  disabled 
                  class="form-input disabled"
                >
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="email">邮箱</label>
                <input 
                  type="email" 
                  id="email" 
                  v-model="userData.email" 
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="phone">手机号</label>
                <input 
                  type="tel" 
                  id="phone" 
                  v-model="userData.phone" 
                  class="form-input"
                >
              </div>
            </div>
            
            <div class="form-group">
              <label for="major">专业</label>
              <input 
                type="text" 
                id="major" 
                v-model="userData.major" 
                class="form-input"
              >
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="resetInfo">重置</button>
              <button type="submit" class="btn btn-primary">保存修改</button>
            </div>
          </form>
        </div>
        
        <!-- 修改密码表单 -->
        <div v-if="activeTab === 'password'" class="form-card">
          <h3 class="form-title">修改密码</h3>
          <form @submit.prevent="updatePassword" class="profile-form">
            <div class="form-group">
              <label for="oldPassword">原密码</label>
              <input 
                type="password" 
                id="oldPassword" 
                v-model="passwordForm.oldPassword" 
                required 
                placeholder="请输入原密码"
                class="form-input"
              >
            </div>
            
            <div class="form-group">
              <label for="newPassword">新密码</label>
              <input 
                type="password" 
                id="newPassword" 
                v-model="passwordForm.newPassword" 
                required 
                placeholder="请输入新密码"
                class="form-input"
              >
              <div class="password-strength">
                <div class="strength-bar">
                  <div 
                    class="strength-fill" 
                    :style="{ width: passwordStrength + '%' }"
                    :class="strengthClass"
                  ></div>
                </div>
                <span class="strength-text">{{ strengthText }}</span>
              </div>
              <div class="password-rules">
                <span :class="{ checked: hasUpperCase }">大写字母</span>
                <span :class="{ checked: hasLowerCase }">小写字母</span>
                <span :class="{ checked: hasNumber }">数字</span>
                <span :class="{ checked: hasSymbol }">特殊字符</span>
                <span :class="{ checked: isPasswordLength }">8位以上</span>
              </div>
            </div>
            
            <div class="form-group">
              <label for="confirmPassword">确认密码</label>
              <input 
                type="password" 
                id="confirmPassword" 
                v-model="passwordForm.confirmPassword" 
                required 
                placeholder="请再次输入新密码"
                class="form-input"
              >
              <span v-if="passwordForm.newPassword !== passwordForm.confirmPassword" class="error-text">两次输入的密码不一致</span>
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="resetPassword">重置</button>
              <button type="submit" class="btn btn-primary">修改密码</button>
            </div>
          </form>
        </div>
      </section>
    </main>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Profile',
  data() {
    return {
      userData: {
        name: '',
        studentId: '',
        email: '',
        phone: '',
        major: ''
      },
      originalUserData: {},
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      activeTab: 'info',
      myActivitiesCount: 0,
      participatedCount: 0,
      favoritesCount: 0,
      showUserMenu: false,
      
      // 密码强度检查
      hasUpperCase: false,
      hasLowerCase: false,
      hasNumber: false,
      hasSymbol: false,
      isPasswordLength: false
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
    passwordStrength() {
      let score = 0;
      if (this.hasUpperCase) score += 20;
      if (this.hasLowerCase) score += 20;
      if (this.hasNumber) score += 20;
      if (this.hasSymbol) score += 20;
      if (this.isPasswordLength) score += 20;
      return score;
    },
    strengthClass() {
      if (this.passwordStrength < 40) return 'weak';
      if (this.passwordStrength < 80) return 'medium';
      return 'strong';
    },
    strengthText() {
      if (this.passwordStrength === 0) return '';
      if (this.passwordStrength < 40) return '弱';
      if (this.passwordStrength < 80) return '中';
      return '强';
    }
  },
  watch: {
    'passwordForm.newPassword': function() {
      this.checkPasswordStrength();
    }
  },
  mounted() {
    if (!this.isLoggedIn) {
      alert('请先登录');
      this.$router.push('/auth');
      return;
    }
    this.fetchUserInfo();
    this.fetchStats();
  },
  methods: {
    async fetchUserInfo() {
      const user = JSON.parse(localStorage.getItem('user'));
      try {
        const response = await axios.get(`/api/users/${user._id}`);
        this.userData = response.data;
        this.originalUserData = { ...response.data };
      } catch (error) {
        console.error('获取用户信息失败:', error);
      }
    },
    
    async fetchStats() {
      const user = JSON.parse(localStorage.getItem('user'));
      try {
        const [activitiesRes, participatedRes] = await Promise.all([
          axios.get(`/api/activities/organizer/${user._id}`),
          axios.get(`/api/users/${user._id}/participations`)
        ]);
        this.myActivitiesCount = activitiesRes.data.length;
        this.participatedCount = participatedRes.data.length;
        this.favoritesCount = 0; // 收藏功能待实现
      } catch (error) {
        console.error('获取统计数据失败:', error);
      }
    },
    
    async updateInfo() {
      const user = JSON.parse(localStorage.getItem('user'));
      try {
        await axios.put(`/api/users/${user._id}`, this.userData);
        localStorage.setItem('user', JSON.stringify({ ...user, ...this.userData }));
        alert('信息更新成功！');
      } catch (error) {
        alert(error.response?.data?.message || '更新失败');
      }
    },
    
    resetInfo() {
      this.userData = { ...this.originalUserData };
    },
    
    checkPasswordStrength() {
      const password = this.passwordForm.newPassword;
      this.hasUpperCase = /[A-Z]/.test(password);
      this.hasLowerCase = /[a-z]/.test(password);
      this.hasNumber = /\d/.test(password);
      this.hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      this.isPasswordLength = password.length >= 8;
    },
    
    async updatePassword() {
      if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
        alert('两次输入的密码不一致');
        return;
      }
      
      if (this.passwordStrength < 40) {
        alert('密码强度太弱，请使用更复杂的密码');
        return;
      }
      
      const user = JSON.parse(localStorage.getItem('user'));
      try {
        await axios.put(`/api/users/${user._id}/password`, {
          oldPassword: this.passwordForm.oldPassword,
          newPassword: this.passwordForm.newPassword
        });
        alert('密码修改成功！请重新登录');
        localStorage.removeItem('user');
        this.$router.push('/auth');
      } catch (error) {
        alert(error.response?.data?.message || '修改失败');
      }
    },
    
    resetPassword() {
      this.passwordForm = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      };
    },
    
    goToHome() {
      this.$router.push('/');
    },
    
    goToCreate() {
      this.$router.push('/create');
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
.profile-container {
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

/* 个人中心区域 */
.profile-section {
  padding: 32px;
  max-width: 800px;
  margin: 0 auto;
}

/* 用户信息卡片 */
.user-info-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
  margin-bottom: 24px;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.avatar {
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  border-radius: 50%;
  font-size: 48px;
}

.user-details h2 {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin: 0 0 8px 0;
}

.user-id, .user-email {
  font-size: 14px;
  color: #888;
  margin: 4px 0;
}

.stats-row {
  display: flex;
  justify-content: space-around;
  padding-top: 20px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 28px;
  font-weight: 700;
  color: #4CAF50;
}

.stat-label {
  font-size: 14px;
  color: #888;
}

/* 标签页 */
.tabs-container {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.tab-btn {
  padding: 12px 32px;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 25px;
  font-size: 15px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  border-color: #4CAF50;
  color: #4CAF50;
}

.tab-btn.active {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  border-color: #4CAF50;
  color: white;
}

/* 表单卡片 */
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

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group {
  margin-bottom: 0;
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

.form-input.disabled {
  background: #f5f5f5;
  color: #999;
  cursor: not-allowed;
}

/* 密码强度 */
.password-strength {
  margin-top: 8px;
}

.strength-bar {
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 3px;
  transition: all 0.3s ease;
}

.strength-fill.weak {
  background: #f44336;
}

.strength-fill.medium {
  background: #ff9800;
}

.strength-fill.strong {
  background: #4CAF50;
}

.strength-text {
  display: inline-block;
  margin-left: 10px;
  font-size: 13px;
  color: #666;
}

.password-rules {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.password-rules span {
  font-size: 12px;
  color: #999;
  padding: 4px 10px;
  background: #f5f5f5;
  border-radius: 4px;
}

.password-rules span.checked {
  color: #4CAF50;
  background: #e8f5e9;
}

.error-text {
  display: block;
  color: #f44336;
  font-size: 13px;
  margin-top: 8px;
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
  
  .profile-section {
    padding: 20px;
  }
  
  .avatar-section {
    flex-direction: column;
    text-align: center;
  }
  
  .stats-row {
    flex-direction: column;
    gap: 16px;
  }
  
  .stat-item {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;
  }
  
  .stat-item:last-child {
    border-bottom: none;
  }
}
</style>