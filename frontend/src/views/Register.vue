<template>
  <div class="register-page">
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
    
    <div class="register-hero">
      <div class="hero-content">
        <h1>加入我们</h1>
        <p>注册账号，开启精彩校园生活</p>
      </div>
    </div>
    
    <div class="container">
      <div class="register-wrapper">
        <div class="register-container card">
          <h3>用户注册</h3>
          <form @submit.prevent="register">
            <div>
              <label for="name">姓名</label>
              <input type="text" id="name" v-model="user.name" required>
            </div>
            <div>
              <label for="studentId">学号</label>
              <input type="text" id="studentId" v-model="user.studentId" required>
            </div>
            <div>
              <label for="email">邮箱</label>
              <input type="email" id="email" v-model="user.email" required>
            </div>
            <div>
              <label for="password">密码</label>
              <input type="password" id="password" v-model="user.password" required>
            </div>
            <button type="submit" class="btn">注册</button>
            <p class="login-link">已有账号？<router-link to="/login">立即登录</router-link></p>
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
  name: 'Register',
  data() {
    return {
      user: {
        name: '',
        studentId: '',
        email: '',
        password: ''
      }
    };
  },
  methods: {
    async register() {
      try {
        await axios.post('/api/users/register', this.user);
        this.$router.push('/login');
      } catch (error) {
        console.error('注册失败:', error);
        alert('注册失败，请检查信息');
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
.register-page {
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
.register-hero {
  background: linear-gradient(135deg, #4CAF50 0%, #2E7D32 50%, #1B5E20 100%);
  padding: 60px 24px;
  text-align: center;
  color: white;
}

.register-hero h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 12px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.register-hero p {
  font-size: 16px;
  opacity: 0.9;
}

/* 注册容器 */
.register-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 0;
}

.register-container {
  width: 100%;
  max-width: 400px;
  padding: 32px;
}

.register-container h3 {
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

.login-link {
  margin-top: 20px;
  text-align: center;
  color: #666;
  font-size: 14px;
}

.login-link a {
  color: #4CAF50;
  text-decoration: none;
  font-weight: 500;
}

.login-link a:hover {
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
  
  .register-container {
    margin: 0 16px;
  }
}
</style>