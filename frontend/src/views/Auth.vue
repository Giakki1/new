<template>
  <div class="auth-container">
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
          <li class="nav-item">
            <span class="nav-icon">🔍</span>
            <span class="nav-text">发现活动</span>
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
        </div>
      </header>

      <!-- 登录/注册卡片 -->
      <section class="auth-section">
        <div class="auth-card">
          <div class="auth-header">
            <h2>欢迎来到校园活动集散平台</h2>
            <p>登录或注册，开启精彩校园生活</p>
          </div>
          
          <div class="auth-tabs">
            <button 
              :class="{ active: activeTab === 'login' }" 
              @click="activeTab = 'login'"
            >登录</button>
            <button 
              :class="{ active: activeTab === 'register' }" 
              @click="activeTab = 'register'"
            >注册</button>
            <button 
              :class="{ active: activeTab === 'forgot' }" 
              @click="activeTab = 'forgot'"
            >找回密码</button>
            <button 
              :class="{ active: activeTab === 'admin' }" 
              @click="activeTab = 'admin'"
            >管理员</button>
          </div>
          
          <!-- 登录表单 -->
          <div v-if="activeTab === 'login'" class="auth-form">
            <h3>用户登录</h3>
            <form @submit.prevent="login">
              <div class="form-group">
                <label for="login-studentId">学号</label>
                <input 
                  type="text" 
                  id="login-studentId" 
                  v-model="loginForm.studentId" 
                  required 
                  placeholder="请输入学号"
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="login-password">密码</label>
                <input 
                  type="password" 
                  id="login-password" 
                  v-model="loginForm.password" 
                  required 
                  placeholder="请输入密码"
                  class="form-input"
                >
              </div>
              <div class="form-options">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="rememberMe">
                  <span class="checkmark"></span>
                  记住我
                </label>
                <button type="button" class="forgot-link" @click="activeTab = 'forgot'">忘记密码?</button>
              </div>
              <button type="submit" class="btn btn-primary">登录</button>
            </form>
          </div>
          
          <!-- 注册表单 -->
          <div v-if="activeTab === 'register'" class="auth-form">
            <h3>用户注册</h3>
            <form @submit.prevent="register">
              <div class="form-row">
                <div class="form-group">
                  <label for="register-studentId">学号</label>
                  <input 
                    type="text" 
                    id="register-studentId" 
                    v-model="registerForm.studentId" 
                    required 
                    placeholder="请输入学号"
                    class="form-input"
                  >
                </div>
                <div class="form-group">
                  <label for="register-name">姓名</label>
                  <input 
                    type="text" 
                    id="register-name" 
                    v-model="registerForm.name" 
                    required 
                    placeholder="请输入姓名"
                    class="form-input"
                  >
                </div>
              </div>
              <div class="form-group">
                <label for="register-password">密码</label>
                <input 
                  type="password" 
                  id="register-password" 
                  v-model="registerForm.password" 
                  required 
                  placeholder="请输入密码（至少8位）"
                  class="form-input"
                  @input="checkPasswordStrength"
                >
                <div class="password-strength">
                  <div class="strength-bar">
                    <span :class="{ active: isPasswordLength }"></span>
                    <span :class="{ active: hasLowerCase }"></span>
                    <span :class="{ active: hasUpperCase }"></span>
                    <span :class="{ active: hasNumber }"></span>
                    <span :class="{ active: hasSymbol }"></span>
                  </div>
                  <p class="strength-text">{{ passwordStrengthText }}</p>
                </div>
              </div>
              <div class="form-group">
                <label for="register-confirm">确认密码</label>
                <input 
                  type="password" 
                  id="register-confirm" 
                  v-model="registerForm.confirmPassword" 
                  required 
                  placeholder="请再次输入密码"
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="register-email">邮箱</label>
                <input 
                  type="email" 
                  id="register-email" 
                  v-model="registerForm.email" 
                  required 
                  placeholder="请输入邮箱"
                  class="form-input"
                >
              </div>
              <div class="form-options">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="registerAgree" required>
                  <span class="checkmark"></span>
                  我已阅读并同意<a href="#" class="link">用户协议</a>和<a href="#" class="link">隐私政策</a>
                </label>
              </div>
              <button type="submit" class="btn btn-primary">注册</button>
            </form>
          </div>
          
          <!-- 找回密码表单 -->
          <div v-if="activeTab === 'forgot'" class="auth-form">
            <h3>找回密码</h3>
            <form @submit.prevent="forgotPassword">
              <div class="form-group">
                <label for="forgot-studentId">学号</label>
                <input 
                  type="text" 
                  id="forgot-studentId" 
                  v-model="forgotForm.studentId" 
                  required 
                  placeholder="请输入学号"
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="forgot-email">邮箱</label>
                <input 
                  type="email" 
                  id="forgot-email" 
                  v-model="forgotForm.email" 
                  required 
                  placeholder="请输入注册邮箱"
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="forgot-code">验证码</label>
                <div class="code-input-group">
                  <input 
                    type="text" 
                    id="forgot-code" 
                    v-model="forgotForm.code" 
                    required 
                    placeholder="请输入验证码"
                    class="form-input code-input"
                  >
                  <button type="button" class="send-code-btn" @click="sendCode">{{ codeButtonText }}</button>
                </div>
              </div>
              <div class="form-group">
                <label for="forgot-password">新密码</label>
                <input 
                  type="password" 
                  id="forgot-password" 
                  v-model="forgotForm.password" 
                  required 
                  placeholder="请输入新密码"
                  class="form-input"
                >
              </div>
              <button type="submit" class="btn btn-primary">重置密码</button>
            </form>
          </div>
          
          <!-- 管理员登录表单 -->
          <div v-if="activeTab === 'admin'" class="auth-form">
            <h3>管理员登录</h3>
            <form @submit.prevent="adminLogin">
              <div class="form-group">
                <label for="admin-username">用户名</label>
                <input 
                  type="text" 
                  id="admin-username" 
                  v-model="adminForm.username" 
                  required 
                  placeholder="请输入用户名"
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="admin-password">密码</label>
                <input 
                  type="password" 
                  id="admin-password" 
                  v-model="adminForm.password" 
                  required 
                  placeholder="请输入密码"
                  class="form-input"
                >
              </div>
              <button type="submit" class="btn btn-primary admin-btn">管理员登录</button>
            </form>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Auth',
  data() {
    return {
      activeTab: 'login',
      rememberMe: false,
      registerAgree: false,
      codeCountdown: 0,
      
      loginForm: {
        studentId: '',
        password: ''
      },
      
      registerForm: {
        studentId: '',
        name: '',
        password: '',
        confirmPassword: '',
        email: ''
      },
      
      forgotForm: {
        studentId: '',
        email: '',
        code: '',
        password: ''
      },
      
      adminForm: {
        username: '',
        password: ''
      },
      
      hasUpperCase: false,
      hasLowerCase: false,
      hasNumber: false,
      hasSymbol: false,
      isPasswordLength: false
    };
  },
  computed: {
    codeButtonText() {
      if (this.codeCountdown > 0) {
        return `${this.codeCountdown}s`;
      }
      return '发送验证码';
    },
    passwordStrengthText() {
      const count = [this.hasUpperCase, this.hasLowerCase, this.hasNumber, this.hasSymbol, this.isPasswordLength].filter(Boolean).length;
      if (count === 0) return '';
      if (count <= 2) return '弱';
      if (count <= 3) return '中';
      return '强';
    }
  },
  methods: {
    checkPasswordStrength() {
      const password = this.registerForm.password;
      this.hasUpperCase = /[A-Z]/.test(password);
      this.hasLowerCase = /[a-z]/.test(password);
      this.hasNumber = /\d/.test(password);
      this.hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      this.isPasswordLength = password.length >= 8;
    },
    
    async login() {
      try {
        const response = await axios.post('/api/auth/login', this.loginForm);
        localStorage.setItem('user', JSON.stringify(response.data));
        
        if (this.rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        } else {
          localStorage.removeItem('rememberMe');
        }
        
        alert('登录成功！');
        this.$router.push('/');
      } catch (error) {
        alert(error.response?.data?.message || '登录失败');
      }
    },
    
    async register() {
      if (this.registerForm.password !== this.registerForm.confirmPassword) {
        alert('两次输入的密码不一致');
        return;
      }
      
      try {
        await axios.post('/api/auth/register', this.registerForm);
        alert('注册成功！请登录');
        this.activeTab = 'login';
      } catch (error) {
        alert(error.response?.data?.message || '注册失败');
      }
    },
    
    async sendCode() {
      if (this.codeCountdown > 0) return;
      
      try {
        await axios.post('/api/auth/send-code', { 
          studentId: this.forgotForm.studentId,
          email: this.forgotForm.email 
        });
        
        this.codeCountdown = 60;
        const timer = setInterval(() => {
          this.codeCountdown--;
          if (this.codeCountdown <= 0) {
            clearInterval(timer);
          }
        }, 1000);
      } catch (error) {
        alert(error.response?.data?.message || '发送失败');
      }
    },
    
    async forgotPassword() {
      try {
        await axios.post('/api/auth/reset-password', this.forgotForm);
        alert('密码重置成功！请登录');
        this.activeTab = 'login';
      } catch (error) {
        alert(error.response?.data?.message || '重置失败');
      }
    },
    
    async adminLogin() {
      try {
        const response = await axios.post('/api/auth/admin/login', this.adminForm);
        localStorage.setItem('admin', JSON.stringify(response.data));
        alert('管理员登录成功！');
        this.$router.push('/admin');
      } catch (error) {
        alert(error.response?.data?.message || '登录失败');
      }
    },
    
    goToHome() {
      this.$router.push('/');
    }
  }
};
</script>

<style scoped>
/* 整体布局 */
.auth-container {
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
}

.action-btn:hover {
  background: #e8f5e9;
}

/* 认证区域 */
.auth-section {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 32px;
}

.auth-card {
  width: 100%;
  max-width: 500px;
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.auth-header {
  text-align: center;
  margin-bottom: 32px;
}

.auth-header h2 {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.auth-header p {
  font-size: 14px;
  color: #888;
  margin: 0;
}

.auth-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.auth-tabs button {
  flex: 1;
  padding: 12px;
  background: transparent;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.auth-tabs button:hover {
  background: #f8fff9;
  color: #4CAF50;
}

.auth-tabs button.active {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
}

.auth-form {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.auth-form h3 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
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

.form-input::placeholder {
  color: #bbb;
}

.code-input-group {
  display: flex;
  gap: 12px;
}

.code-input {
  flex: 1;
}

.send-code-btn {
  padding: 14px 20px;
  background: #f0f2f5;
  color: #4CAF50;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.send-code-btn:hover:not(:disabled) {
  background: #e8f5e9;
}

.send-code-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.password-strength {
  margin-top: 10px;
}

.strength-bar {
  display: flex;
  gap: 4px;
  margin-bottom: 6px;
}

.strength-bar span {
  flex: 1;
  height: 4px;
  background: #eee;
  border-radius: 2px;
  transition: all 0.3s ease;
}

.strength-bar span.active {
  background: #4CAF50;
}

.strength-text {
  font-size: 12px;
  color: #888;
  margin: 0;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.checkbox-label input {
  display: none;
}

.checkmark {
  width: 18px;
  height: 18px;
  border: 2px solid #ddd;
  border-radius: 4px;
  position: relative;
  transition: all 0.3s ease;
}

.checkbox-label input:checked + .checkmark {
  background: #4CAF50;
  border-color: #4CAF50;
}

.checkbox-label input:checked + .checkmark::after {
  content: '✓';
  position: absolute;
  top: -2px;
  left: 3px;
  color: white;
  font-size: 14px;
  font-weight: bold;
}

.forgot-link {
  font-size: 14px;
  color: #4CAF50;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
}

.forgot-link:hover {
  text-decoration: underline;
}

.link {
  color: #4CAF50;
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

.btn {
  width: 100%;
  padding: 16px;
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

.admin-btn {
  background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
}

.admin-btn:hover {
  box-shadow: 0 6px 20px rgba(33, 150, 243, 0.4);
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
  .auth-card {
    padding: 24px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>