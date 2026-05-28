<template>
  <div class="admin-container">
    <!-- 侧边栏导航 -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-text">校园活动集散平台</span>
        </div>
        <p class="logo-subtitle">管理员管理后台</p>
      </div>
      
      <nav class="sidebar-nav">
        <ul class="nav-list">
          <li class="nav-item" :class="{ active: activeTab === 'dashboard' }" @click="activeTab = 'dashboard'">
            <span class="nav-icon">📊</span>
            <span class="nav-text">数据概览</span>
          </li>
          <li class="nav-item" :class="{ active: activeTab === 'activities' }" @click="activeTab = 'activities'">
            <span class="nav-icon">📋</span>
            <span class="nav-text">活动管理</span>
          </li>
          <li class="nav-item" :class="{ active: activeTab === 'users' }" @click="activeTab = 'users'">
            <span class="nav-icon">👥</span>
            <span class="nav-text">用户管理</span>
          </li>
          <li class="nav-item" :class="{ active: activeTab === 'reports' }" @click="activeTab = 'reports'">
            <span class="nav-icon">📈</span>
            <span class="nav-text">报表统计</span>
          </li>
        </ul>
      </nav>
      
      <div class="sidebar-footer">
        <button class="logout-btn" @click="logout">
          <span class="nav-icon">🚪</span>
          <span>退出登录</span>
        </button>
      </div>
    </aside>

    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 顶部导航 -->
      <header class="top-header">
        <div class="header-title">
          <h1>{{ getPageTitle() }}</h1>
        </div>
        <div class="header-user">
          <span class="user-avatar">👤</span>
          <span class="user-name">{{ adminName }}</span>
        </div>
      </header>

      <!-- 内容区域 -->
      <section class="content-section">
        <!-- 数据概览 -->
        <div v-if="activeTab === 'dashboard'" class="dashboard-content">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon">🎉</div>
              <div class="stat-info">
                <span class="stat-value">{{ stats.totalActivities }}</span>
                <span class="stat-label">总活动数</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">👥</div>
              <div class="stat-info">
                <span class="stat-value">{{ stats.totalUsers }}</span>
                <span class="stat-label">注册用户</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">✅</div>
              <div class="stat-info">
                <span class="stat-value">{{ stats.totalRegistrations }}</span>
                <span class="stat-label">报名总数</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">🔥</div>
              <div class="stat-info">
                <span class="stat-value">{{ stats.ongoingActivities }}</span>
                <span class="stat-label">进行中活动</span>
              </div>
            </div>
          </div>
          
          <div class="recent-activities">
            <h3>最近活动</h3>
            <table class="activity-table">
              <thead>
                <tr>
                  <th>活动名称</th>
                  <th>类型</th>
                  <th>状态</th>
                  <th>报名人数</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="activity in recentActivities" :key="activity._id">
                  <td>{{ activity.title }}</td>
                  <td>{{ activity.type }}</td>
                  <td><span :class="['status-badge', getStatusClass(activity.status)]">{{ activity.status }}</span></td>
                  <td>{{ activity.participants?.length || 0 }}/{{ activity.maxParticipants }}</td>
                  <td>
                    <button class="action-btn view-btn" @click="viewActivity(activity._id)">查看</button>
                    <button class="action-btn edit-btn" @click="editActivity(activity._id)">编辑</button>
                    <button class="action-btn delete-btn" @click="deleteActivity(activity._id)">删除</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 活动管理 -->
        <div v-if="activeTab === 'activities'" class="activities-content">
          <div class="search-bar">
            <input type="text" v-model="searchKeyword" placeholder="搜索活动名称..." class="search-input" @input="filterActivities">
            <button class="search-btn">搜索</button>
            <button class="add-btn" @click="showAddModal = true">+ 添加活动</button>
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>活动名称</th>
                <th>类型</th>
                <th>开始时间</th>
                <th>地点</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="activity in filteredActivities" :key="activity._id">
                <td>{{ activity.title }}</td>
                <td>{{ activity.type }}</td>
                <td>{{ formatDateTime(activity.startTime) }}</td>
                <td>{{ activity.location }}</td>
                <td><span :class="['status-badge', getStatusClass(activity.status)]">{{ activity.status }}</span></td>
                <td>
                  <button class="action-btn view-btn" @click="viewActivity(activity._id)">查看</button>
                  <button class="action-btn edit-btn" @click="editActivity(activity._id)">编辑</button>
                  <button class="action-btn delete-btn" @click="deleteActivity(activity._id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 用户管理 -->
        <div v-if="activeTab === 'users'" class="users-content">
          <div class="search-bar">
            <input type="text" v-model="userSearchKeyword" placeholder="搜索用户名或学号..." class="search-input" @input="filterUsers">
            <button class="search-btn">搜索</button>
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>学号</th>
                <th>姓名</th>
                <th>邮箱</th>
                <th>注册时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in filteredUsers" :key="user._id">
                <td>{{ user.studentId }}</td>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>{{ formatDate(user.createdAt) }}</td>
                <td>
                  <button class="action-btn view-btn">查看</button>
                  <button class="action-btn delete-btn" @click="deleteUser(user._id)">删除</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 报表统计 -->
        <div v-if="activeTab === 'reports'" class="reports-content">
          <div class="report-section">
            <h3>活动类型分布</h3>
            <div class="chart-container">
              <div class="chart-bar" v-for="item in typeDistribution" :key="item.type">
                <span class="bar-label">{{ item.type }}</span>
                <div class="bar-track">
                  <div class="bar-fill" :style="{ width: item.percentage + '%' }"></div>
                </div>
                <span class="bar-value">{{ item.count }}</span>
              </div>
            </div>
          </div>
          <div class="report-section">
            <h3>月度活动趋势</h3>
            <div class="chart-container">
              <div class="line-chart">
                <div class="chart-bars">
                  <div v-for="(count, month) in monthlyTrend" :key="month" class="bar-wrapper">
                    <div class="bar" :style="{ height: (count / maxMonthlyCount * 100) + '%' }"></div>
                    <span class="bar-month">{{ month }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="report-section">
            <h3>活动状态分布</h3>
            <div class="chart-container">
              <div class="pie-chart" :style="{ 
                '--pending': statusDistribution.pending + '%',
                '--active': statusDistribution.active + '%',
                '--ended': statusDistribution.ended + '%'
              }"></div>
              <div class="pie-legend">
                <div class="legend-item">
                  <span class="legend-color pending"></span>
                  <span>未开始: {{ statusDistribution.pending }}%</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color active"></span>
                  <span>进行中: {{ statusDistribution.active }}%</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color ended"></span>
                  <span>已结束: {{ statusDistribution.ended }}%</span>
                </div>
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
  name: 'Admin',
  data() {
    return {
      activeTab: 'dashboard',
      adminName: '管理员',
      searchKeyword: '',
      userSearchKeyword: '',
      showAddModal: false,
      stats: {
        totalActivities: 0,
        totalUsers: 0,
        totalRegistrations: 0,
        ongoingActivities: 0
      },
      recentActivities: [],
      activities: [],
      filteredActivities: [],
      users: [],
      filteredUsers: [],
      typeDistribution: [],
      monthlyTrend: {},
      maxMonthlyCount: 1,
      statusDistribution: {
        pending: 0,
        active: 0,
        ended: 0
      }
    };
  },
  mounted() {
    const admin = localStorage.getItem('admin');
    if (admin) {
      this.adminName = JSON.parse(admin).name || '管理员';
    }
    this.fetchData();
  },
  methods: {
    async fetchData() {
      try {
        // 获取活动列表
        const activitiesResponse = await axios.get('/api/activities');
        this.activities = activitiesResponse.data;
        this.filteredActivities = activitiesResponse.data;
        this.recentActivities = activitiesResponse.data.slice(0, 5);
        
        // 获取用户列表
        const usersResponse = await axios.get('/api/users');
        this.users = usersResponse.data;
        this.filteredUsers = usersResponse.data;
        
        // 计算统计数据
        this.calculateStats();
        
        // 生成报表数据
        this.generateReports();
      } catch (error) {
        console.error('获取数据失败:', error);
      }
    },
    calculateStats() {
      // 总活动数
      this.stats.totalActivities = this.activities.length;
      
      // 注册用户数
      this.stats.totalUsers = this.users.length;
      
      // 报名总数
      this.stats.totalRegistrations = this.activities.reduce((sum, a) => {
        return sum + (a.participants?.length || 0);
      }, 0);
      
      // 进行中活动数
      this.stats.ongoingActivities = this.activities.filter(a => a.status === '进行中').length;
    },
    generateReports() {
      // 活动类型分布
      const typeCount = {};
      this.activities.forEach(a => {
        typeCount[a.type] = (typeCount[a.type] || 0) + 1;
      });
      const total = this.activities.length || 1;
      this.typeDistribution = Object.entries(typeCount).map(([type, count]) => ({
        type,
        count,
        percentage: Math.round((count / total) * 100)
      }));
      
      // 月度活动趋势（按创建时间统计）
      const monthCount = {};
      const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
      months.forEach(m => monthCount[m] = 0);
      
      this.activities.forEach(a => {
        const month = new Date(a.createdAt).getMonth();
        monthCount[months[month]]++;
      });
      this.monthlyTrend = monthCount;
      this.maxMonthlyCount = Math.max(...Object.values(monthCount), 1);
      
      // 活动状态分布
      const statusCount = { '未开始': 0, '进行中': 0, '已结束': 0 };
      this.activities.forEach(a => {
        if (statusCount[a.status] !== undefined) {
          statusCount[a.status]++;
        }
      });
      const totalActivities = this.activities.length || 1;
      this.statusDistribution = {
        pending: Math.round((statusCount['未开始'] / totalActivities) * 100),
        active: Math.round((statusCount['进行中'] / totalActivities) * 100),
        ended: Math.round((statusCount['已结束'] / totalActivities) * 100)
      };
    },
    getPageTitle() {
      const titles = {
        dashboard: '数据概览',
        activities: '活动管理',
        users: '用户管理',
        reports: '报表统计'
      };
      return titles[this.activeTab] || '管理后台';
    },
    getStatusClass(status) {
      const classMap = {
        '未开始': 'status-pending',
        '进行中': 'status-active',
        '已结束': 'status-ended'
      };
      return classMap[status] || 'status-pending';
    },
    formatDateTime(dateString) {
      if (!dateString) return '-';
      return new Date(dateString).toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    },
    formatDate(dateString) {
      if (!dateString) return '-';
      return new Date(dateString).toLocaleDateString('zh-CN');
    },
    filterActivities() {
      if (!this.searchKeyword) {
        this.filteredActivities = this.activities;
      } else {
        const keyword = this.searchKeyword.toLowerCase();
        this.filteredActivities = this.activities.filter(a => 
          a.title.toLowerCase().includes(keyword) ||
          a.type.toLowerCase().includes(keyword)
        );
      }
    },
    filterUsers() {
      if (!this.userSearchKeyword) {
        this.filteredUsers = this.users;
      } else {
        const keyword = this.userSearchKeyword.toLowerCase();
        this.filteredUsers = this.users.filter(u => 
          u.name.toLowerCase().includes(keyword) ||
          u.studentId.toLowerCase().includes(keyword) ||
          u.email.toLowerCase().includes(keyword)
        );
      }
    },
    viewActivity(id) {
      this.$router.push(`/activity/${id}`);
    },
    editActivity(id) {
      this.$router.push(`/edit-activity/${id}`);
    },
    async deleteActivity(id) {
      if (confirm('确定要删除这个活动吗？')) {
        try {
          await axios.delete(`/api/activities/${id}`);
          this.fetchData();
          alert('删除成功');
        } catch (error) {
          console.error('删除失败:', error);
          alert('删除失败');
        }
      }
    },
    async deleteUser(id) {
      if (confirm('确定要删除这个用户吗？')) {
        try {
          await axios.delete(`/api/users/${id}`);
          this.fetchData();
          alert('删除成功');
        } catch (error) {
          console.error('删除失败:', error);
          alert('删除失败');
        }
      }
    },
    logout() {
      localStorage.removeItem('admin');
      this.$router.push('/auth');
    }
  }
};
</script>

<style scoped>
.admin-container {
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

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: white;
}

.logo-subtitle {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 8px;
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

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  background: rgba(244, 67, 54, 0.2);
  color: #ff5252;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: rgba(244, 67, 54, 0.3);
}

/* 主内容区域 */
.main-content {
  flex: 1;
  margin-left: 240px;
  min-height: 100vh;
}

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

.header-title h1 {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0;
}

.header-user {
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

.content-section {
  padding: 32px;
}

/* 数据概览 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
}

.stat-icon {
  font-size: 40px;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
}

.stat-label {
  font-size: 14px;
  color: #888;
  margin-top: 4px;
}

.recent-activities {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
}

.recent-activities h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px 0;
}

.activity-table, .data-table {
  width: 100%;
  border-collapse: collapse;
}

.activity-table th, .data-table th {
  text-align: left;
  padding: 12px 16px;
  font-weight: 600;
  color: #666;
  font-size: 14px;
  border-bottom: 2px solid #f0f0f0;
}

.activity-table td, .data-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  color: #333;
}

.activity-table tbody tr:hover, .data-table tbody tr:hover {
  background: #f8f9fa;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status-active {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
}

.status-pending {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
  color: white;
}

.status-ended {
  background: #999;
  color: white;
}

.action-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  margin-right: 8px;
  transition: all 0.3s ease;
}

.view-btn {
  background: #f0f2f5;
  color: #333;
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

/* 搜索栏 */
.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.search-input {
  flex: 1;
  max-width: 400px;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.search-input:focus {
  border-color: #4CAF50;
}

.search-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.add-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

/* 报表统计 */
.report-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
}

.report-section h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px 0;
}

.chart-container {
  width: 100%;
}

.chart-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.bar-label {
  width: 100px;
  font-size: 14px;
  color: #666;
}

.bar-track {
  flex: 1;
  height: 24px;
  background: #f0f2f5;
  border-radius: 12px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  border-radius: 12px;
  transition: width 0.3s ease;
}

.bar-value {
  width: 40px;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.line-chart {
  height: 200px;
}

.chart-bars {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 100%;
  padding: 20px 0;
}

.bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.bar {
  width: 40px;
  background: linear-gradient(180deg, #4CAF50 0%, #45a049 100%);
  border-radius: 8px 8px 0 0;
  transition: height 0.3s ease;
  min-height: 10px;
}

.bar-month {
  font-size: 12px;
  color: #666;
}

/* 饼图 */
.pie-chart {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: conic-gradient(
    #ff9800 0% var(--pending, 0%),
    #4CAF50 var(--pending, 0%) calc(var(--pending, 0%) + var(--active, 0%)),
    #999 calc(var(--pending, 0%) + var(--active, 0%)) 100%
  );
  margin: 0 auto 20px;
  position: relative;
}

.pie-chart::before {
  content: '';
  position: absolute;
  top: 20%;
  left: 20%;
  width: 60%;
  height: 60%;
  background: white;
  border-radius: 50%;
}

.pie-legend {
  display: flex;
  justify-content: center;
  gap: 30px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.legend-color.pending {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
}

.legend-color.active {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
}

.legend-color.ended {
  background: #999;
}
</style>