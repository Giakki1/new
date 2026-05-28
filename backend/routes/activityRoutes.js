const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Activity = require('../models/Activity');

// 创建活动
router.post('/', async (req, res) => {
  try {
    const activity = new Activity(req.body);
    await activity.save();
    res.status(201).json(activity);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 更新活动状态
const updateActivityStatus = (activity) => {
  const now = new Date();
  const startTime = new Date(activity.startTime);
  const endTime = new Date(activity.endTime);
  
  if (now < startTime) {
    activity.status = '未开始';
  } else if (now >= startTime && now <= endTime) {
    activity.status = '进行中';
  } else {
    activity.status = '已结束';
  }
  return activity;
};

// 获取所有活动
router.get('/', async (req, res) => {
  try {
    let activities = await Activity.find().populate('organizer participants');
    // 自动更新活动状态
    activities = activities.map(updateActivityStatus);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 获取用户创建的活动 - 必须放在 /:id 之前
router.get('/organizer/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    console.log('查询用户ID:', userId);
    
    // 尝试将字符串ID转换为ObjectId
    let organizerId;
    try {
      organizerId = new mongoose.Types.ObjectId(userId);
    } catch (e) {
      // 如果转换失败，直接使用字符串查询
      organizerId = userId;
    }
    
    let activities = await Activity.find({ organizer: organizerId }).populate('organizer participants');
    // 自动更新活动状态
    activities = activities.map(updateActivityStatus);
    console.log('查询结果:', activities.length, '个活动');
    res.json(activities);
  } catch (error) {
    console.error('查询错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 获取用户报名的活动 - 必须放在 /:id 之前
router.get('/participant/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    console.log('查询报名用户ID:', userId);
    console.log('用户ID类型:', typeof userId);
    
    // 尝试将字符串ID转换为ObjectId
    let participantId;
    try {
      participantId = new mongoose.Types.ObjectId(userId);
      console.log('转换为ObjectId成功');
    } catch (e) {
      // 如果转换失败，直接使用字符串查询
      participantId = userId;
      console.log('转换为ObjectId失败，使用字符串查询');
    }
    
    console.log('查询条件 participants:', participantId);
    console.log('查询条件类型:', typeof participantId);
    
    // 先查询所有活动，看看数据库中的数据
    const allActivities = await Activity.find();
    console.log('数据库中所有活动数:', allActivities.length);
    
    // 打印每个活动的参与者信息
    allActivities.forEach((act, index) => {
      console.log(`活动${index+1}: ${act.title}`);
      console.log(`  参与者数量: ${act.participants.length}`);
      console.log(`  参与者ID:`, act.participants.map(p => p.toString()));
    });
    
    let activities = await Activity.find({ participants: participantId }).populate('organizer participants');
    // 自动更新活动状态
    activities = activities.map(updateActivityStatus);
    console.log('报名查询结果:', activities.length, '个活动');
    res.json(activities);
  } catch (error) {
    console.error('查询报名错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 清理所有活动数据
router.delete('/clear', async (req, res) => {
  try {
    await Activity.deleteMany({});
    res.json({ message: '所有活动数据已清理' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 获取单个活动
router.get('/:id', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id).populate('organizer participants');
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 更新活动
router.put('/:id', async (req, res) => {
  try {
    const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    res.json(activity);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 删除活动
router.delete('/:id', async (req, res) => {
  try {
    const activity = await Activity.findByIdAndDelete(req.params.id);
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    res.json({ message: '活动删除成功' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 报名活动
router.post('/:id/join', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    
    if (activity.participants.length >= activity.maxParticipants) {
      return res.status(400).json({ message: '活动人数已满' });
    }
    
    // 将 userId 转换为 ObjectId 进行比较
    let userId;
    try {
      userId = new mongoose.Types.ObjectId(req.body.userId);
    } catch (e) {
      userId = req.body.userId;
    }
    
    // 使用 toString() 来比较 ObjectId
    const hasJoined = activity.participants.some(p => p.toString() === userId.toString());
    if (hasJoined) {
      return res.status(400).json({ message: '您已经报名该活动' });
    }
    
    activity.participants.push(userId);
    await activity.save();
    // 重新获取活动数据并populate参与者信息
    const updatedActivity = await Activity.findById(req.params.id).populate('organizer participants');
    res.json(updatedActivity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 取消报名
router.post('/:id/leave', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ message: '活动不存在' });
    
    activity.participants = activity.participants.filter(id => id.toString() !== req.body.userId);
    await activity.save();
    // 重新获取活动数据并populate参与者信息
    const updatedActivity = await Activity.findById(req.params.id).populate('organizer participants');
    res.json(updatedActivity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;