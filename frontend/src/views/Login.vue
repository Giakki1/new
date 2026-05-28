<template>
  <div class="login-page">
    <!-- 顶部导航栏 -->
    <nav class="navbar">
      <div class="navbar-container">
        <div class="navbar-left">
          <div class="logo">
            <router-link to="/" class="logo-link">
              <span class="logo-icon">🎓</span>
              <span class="logo-text">校园活动集散平台</span>
            </router-link>
          </div>
        </div>
        <div class="navbar-center">
          <div class="navbar-menu">
            <router-link to="/" class="menu-item">首页</router-link>
            <span class="menu-item" @click="checkLoginAndNavigate('/create')">发起活动</span>
            <span class="menu-item" @click="checkLoginAndNavigate('/profile')">个人中心</span>
          </div>
        </div>
        <div class="navbar-right">
          <router-link to="/auth" class="nav-btn login-btn">登录/注册</router-link>
        </div>
      </div>
    </nav>
    
    <div class="login-hero">
      <div class="hero-content">
        <h1>欢迎回来</h1>
        <p>登录您的账号，发现更多精彩活动</p>
      </div>
    </div>
    
    <div class="container">
      <div class="login-wrapper">
        <div class="login-container card">
          <h3>用户登录</h3>
          <form @submit.prevent="login">
            <div>
              <label for="studentId">学号</label>
              <input type="text" id="studentId" v-model="user.studentId" required>
            </div>
            <div>
              <label for="password">密码</label>
              <input type="password" id="password" v-model="user.password" required>
            </div>
            <button type="submit" class="btn">登录</button>
            <p class="register-link">还没有账号？<router-link to="/register">立即注册</router-link></p>
          </form>
        </div>
      </div>
    </div>
    
    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-logo">
            <span class="logo-icon">🎓</span>
            <span class="logo-text">校园活动集散平台</span>
          </div>
          <p>让校园生活更加精彩</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Login',
  data() {
    return {
      user: {
        studentId: '',
        password: ''
      }
    };
  },
  methods: {
    async login() {
      try {
        const response = await axios.post('/api/users/login', this.user);
        localStorage.setItem('user', JSON.stringify(response.data));
        this.$router.push('/');
      } catch (error) {
        console.error('登录失败:', error);
        alert('用户名或密码错误');
      }
    },
    checkLoginAndNavigate(path) {
      const isLoggedIn = localStorage.getItem('user') !== null;
      if (!isLoggedIn) {
        alert('请先登录');
      } else {
        this.$router.push(path);
      }
    }
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
}

/* 导航栏 */
.navbar {
  background: white;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 1000;
  width: 100%;
}

.navbar-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 70px;
}

.navbar-left {
  flex: 1;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: #333;
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.navbar-center {
  flex: 2;
  display: flex;
  justify-content: center;
}

.navbar-menu {
  display: flex;
  gap: 30px;
}

.menu-item {
  text-decoration: none;
  color: #555;
  font-size: 15px;
  font-weight: 500;
  padding: 10px 18px;
  border-radius: 25px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.menu-item:hover {
  color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
}

.navbar-right {
  flex: 1;
  display: flex;
  justify-content: flex-end;
}

.nav-btn {
  text-decoration: none;
  color: #555;
  font-size: 15px;
  font-weight: 500;
  padding: 10px 20px;
  border-radius: 25px;
  transition: all 0.3s ease;
}

.login-btn {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.3);
}

/* 英雄区域 */
.login-hero {
  background: linear-gradient(135deg, #4CAF50 0%, #2E7D32 50%, #1B5E20 100%);
  padding: 60px 24px;
  text-align: center;
  color: white;
}

.login-hero h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 12px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.login-hero p {
  font-size: 16px;
  opacity: 0.9;
}

/* 登录容器 */
.login-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 0;
}

.login-container {
  width: 100%;
  max-width: 400px;
  padding: 32px;
}

.login-container h3 {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 24px;
  text-align: center;
}

form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

form div {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

form label {
  font-weight: 600;
  color: #444;
  font-size: 14px;
}

form input {
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background-color: #fafafa;
}

form input:focus {
  outline: none;
  border-color: #4CAF50;
  background-color: white;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.btn {
  margin-top: 10px;
  padding: 14px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.3);
}

.register-link {
  margin-top: 20px;
  text-align: center;
  color: #666;
  font-size: 14px;
}

.register-link a {
  color: #4CAF50;
  text-decoration: none;
  font-weight: 500;
}

.register-link a:hover {
  text-decoration: underline;
}

/* 页脚 */
.footer {
  background: #2c3e50;
  color: white;
  padding: 40px 0;
  margin-top: 40px;
}

.footer-content {
  text-align: center;
}

.footer-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 12px;
}

.footer .logo-text {
  color: white;
  -webkit-text-fill-color: white;
}

.footer p {
  opacity: 0.8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-container {
    padding: 0 16px;
  }
  
  .navbar-menu {
    display: none;
  }
  
  .login-container {
    margin: 0 16px;
  }
}
</style>