const express = require('express');
const router = express.Router();
const User = require('../models/User');

// 注册用户
router.post('/register', async (req, res) => {
  try {
    // 检查学号是否已存在
    const existingStudentId = await User.findOne({ studentId: req.body.studentId });
    if (existingStudentId) {
      return res.status(400).json({ message: '学号已注册' });
    }
    
    // 检查邮箱是否已存在
    const existingEmail = await User.findOne({ email: req.body.email });
    if (existingEmail) {
      return res.status(400).json({ message: '邮箱已被使用' });
    }
    
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 用户登录
router.post('/login', async (req, res) => {
  try {
    const { studentId, password } = req.body;
    const user = await User.findOne({ studentId, password });
    if (!user) return res.status(401).json({ message: '用户名或密码错误' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 管理员登录
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log('管理员登录尝试:', username, password);
    
    // 检查是否为管理员账号 (用户提供的管理员账号)
    if (username === '00000000000' && password === 'Admin123!') {
      // 返回管理员信息
      res.json({
        _id: 'admin-id',
        name: '管理员',
        studentId: '00000000000',
        email: 'admin@example.com',
        isAdmin: true
      });
    } else {
      return res.status(401).json({ message: '用户名或密码错误' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 清理所有用户数据
router.delete('/clear', async (req, res) => {
  try {
    await User.deleteMany({});
    res.json({ message: '所有用户数据已清理' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 获取所有用户
router.get('/', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 获取用户信息
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: '用户不存在' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 更新用户信息
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) return res.status(404).json({ message: '用户不存在' });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 修改密码
router.post('/:id/change-password', async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: '用户不存在' });
    
    // 验证旧密码
    if (user.password !== oldPassword) {
      return res.status(400).json({ message: '旧密码错误' });
    }
    
    // 更新密码
    user.password = newPassword;
    await user.save();
    res.json({ message: '密码修改成功' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 删除用户
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: '用户不存在' });
    res.json({ message: '用户删除成功' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;