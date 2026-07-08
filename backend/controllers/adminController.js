const { adminStats, recentActivity } = require('../data/mockData');
const User = require('../models/User');

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    let userCount = adminStats.totalUsers;
    try {
      userCount = await User.countDocuments();
    } catch (_) {}

    res.json({
      success: true,
      stats: { ...adminStats, totalUsers: userCount },
      recentActivity,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, users, total: users.length });
  } catch (err) {
    // Return mock if DB not connected
    res.json({
      success: true,
      users: [
        { _id: '1', name: 'Alex Creator', email: 'alex@gmail.com', plan: 'pro', createdAt: new Date() },
        { _id: '2', name: 'Sarah M', email: 'sarah@outlook.com', plan: 'free', createdAt: new Date() },
        { _id: '3', name: 'Tech Marketer', email: 'tech@yahoo.com', plan: 'enterprise', createdAt: new Date() },
      ],
      total: 3,
    });
  }
};
