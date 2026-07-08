const mongoose = require('mongoose');
const Report = require('../models/Report');

// Mock fallback for reports when MongoDB is offline
const mockReports = [];

// POST /api/reports
exports.saveReport = async (req, res) => {
  try {
    const { type, title, videoUrl, niche, reportData } = req.body;
    
    if (!type || !reportData) {
      return res.status(400).json({ error: 'Type and reportData are required' });
    }

    if (mongoose.connection.readyState !== 1) {
      const newReport = {
        _id: 'mock-report-' + Date.now(),
        userId: req.user.id,
        type,
        title: title || 'Saved Report',
        videoUrl: videoUrl || '',
        niche: niche || '',
        reportData,
        status: 'completed',
        createdAt: new Date(),
      };
      mockReports.push(newReport);
      return res.status(201).json({ success: true, report: newReport });
    }

    const report = await Report.create({
      userId: req.user.id,
      type,
      title: title || 'Saved Report',
      videoUrl,
      niche,
      reportData,
    });

    res.status(201).json({ success: true, report });
  } catch (err) {
    console.error('Save report error:', err);
    res.status(500).json({ error: 'Failed to save report' });
  }
};

// GET /api/reports
exports.getHistory = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const userReports = mockReports
        .filter(r => r.userId === req.user.id)
        .sort((a, b) => b.createdAt - a.createdAt);
      return res.json({ success: true, reports: userReports });
    }

    const reports = await Report.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (err) {
    console.error('Fetch reports error:', err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
};
