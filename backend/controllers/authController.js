const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: process.env.JWT_EXPIRE || '7d' });

// Mock Database for users without MongoDB
const mockDB = [
  { _id: 'mock-demo-1', name: 'Demo User', email: 'demo@trendvision.ai', password: 'demo1234', plan: 'pro', role: 'admin', apiCallsUsed: 42, reportsGenerated: 12, savedChannels: [], createdAt: new Date() }
];

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please provide name, email, and password' });
    }

    // MOCK FALLBACK if MongoDB is disconnected
    if (mongoose.connection.readyState !== 1) {
      const exists = mockDB.find(u => u.email === email);
      if (exists) return res.status(409).json({ error: 'Email already registered' });
      
      const newUser = { _id: 'mock-' + Date.now(), name, email, password, plan: 'free', role: 'user', apiCallsUsed: 0, reportsGenerated: 0, savedChannels: [], createdAt: new Date() };
      mockDB.push(newUser);
      
      return res.status(201).json({
        success: true,
        token: signToken(newUser._id),
        user: { id: newUser._id, name, email, plan: 'free', role: 'user', savedChannels: [], createdAt: newUser.createdAt }
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        role: user.role,
        savedChannels: user.savedChannels || [],
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    // MOCK FALLBACK if MongoDB is disconnected
    if (mongoose.connection.readyState !== 1) {
      const user = mockDB.find(u => u.email === email && u.password === password);
      if (!user) return res.status(401).json({ error: 'Invalid email or password' });
      user.lastLogin = new Date();
      return res.json({
        success: true,
        token: signToken(user._id),
        user: { id: user._id, name: user.name, email: user.email, plan: user.plan, role: user.role, apiCallsUsed: user.apiCallsUsed, reportsGenerated: user.reportsGenerated, savedChannels: user.savedChannels, lastLogin: user.lastLogin, createdAt: user.createdAt }
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        role: user.role,
        apiCallsUsed: user.apiCallsUsed,
        reportsGenerated: user.reportsGenerated,
        savedChannels: user.savedChannels,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
};

// GET /api/auth/profile
exports.getProfile = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const user = mockDB.find(u => u._id === req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, plan: user.plan, role: user.role, apiCallsUsed: user.apiCallsUsed, reportsGenerated: user.reportsGenerated, savedChannels: user.savedChannels, lastLogin: user.lastLogin, createdAt: user.createdAt } });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        role: user.role,
        apiCallsUsed: user.apiCallsUsed,
        reportsGenerated: user.reportsGenerated,
        savedChannels: user.savedChannels,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    
    if (mongoose.connection.readyState !== 1) {
      const user = mockDB.find(u => u._id === req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      user.name = name;
      return res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, savedChannels: user.savedChannels } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// POST /api/auth/channels/toggle
exports.toggleSavedChannel = async (req, res) => {
  try {
    const { channelId, channelName, thumbnail } = req.body;
    
    if (mongoose.connection.readyState !== 1) {
      const user = mockDB.find(u => u._id === req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      const idx = user.savedChannels.findIndex(c => c.channelId === channelId);
      if (idx > -1) user.savedChannels.splice(idx, 1);
      else user.savedChannels.push({ channelId, channelName, thumbnail });
      return res.json({ success: true, savedChannels: user.savedChannels });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const idx = user.savedChannels.findIndex(c => c.channelId === channelId);
    if (idx > -1) user.savedChannels.splice(idx, 1);
    else user.savedChannels.push({ channelId, channelName, thumbnail });

    await user.save();
    res.json({ success: true, savedChannels: user.savedChannels });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle channel' });
  }
};
