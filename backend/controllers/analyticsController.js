const { fetchLiveAnalytics, getTrendingVideos, CATEGORY_MAP } = require('../services/youtubeService');
const { viewsGrowthData, sentimentData, categories, keywords: mockKeywords, trendingTopics: mockTopics, topCreators: mockCreators } = require('../data/mockData');

// GET /api/analytics/overview
exports.getOverview = async (req, res) => {
  try {
    const { regionCode } = req.query;
    const live = await fetchLiveAnalytics('', regionCode);
    res.json({
      success: true,
      stats: {
        totalVideosAnalyzed: 284710 + Math.floor(Math.random() * 500),
        trendingTopicsTracked: live ? live.trendingTopics.length : 12,
        categoriesMonitored: categories.length,
        avgEngagementScore: 87.4,
      },
      viewsGrowth: viewsGrowthData,
      sentiment: sentimentData,
      categories,
      keywords: live ? live.keywords : mockKeywords,
    });
  } catch (err) {
    console.error('Overview error:', err);
    res.status(500).json({ error: 'Failed to fetch overview analytics' });
  }
};

// GET /api/analytics/trending-topics
exports.getTrendingTopics = async (req, res) => {
  try {
    const { category, regionCode } = req.query;
    const live = await fetchLiveAnalytics(category && category !== 'All' ? category : '', regionCode);
    const topics = live ? live.trendingTopics : mockTopics;
    res.json({ success: true, topics, total: topics.length });
  } catch (err) {
    console.error('Trending topics error:', err);
    res.status(500).json({ error: 'Failed to fetch trending topics' });
  }
};

// GET /api/analytics/categories
exports.getCategories = async (req, res) => {
  res.json({ success: true, categories });
};

// GET /api/analytics/keywords
exports.getKeywords = async (req, res) => {
  try {
    const { trend, regionCode } = req.query;
    const live = await fetchLiveAnalytics('', regionCode);
    let kws = live ? live.keywords : mockKeywords;
    if (trend && trend !== 'all') kws = kws.filter(k => k.trend === trend);
    res.json({ success: true, keywords: kws });
  } catch (err) {
    console.error('Keywords error:', err);
    res.status(500).json({ error: 'Failed to fetch keywords' });
  }
};

// GET /api/analytics/top-creators
exports.getTopCreators = async (req, res) => {
  try {
    const { regionCode } = req.query;
    const live = await fetchLiveAnalytics('', regionCode);
    res.json({ success: true, creators: live ? live.topCreators : mockCreators });
  } catch (err) {
    console.error('Top creators error:', err);
    res.status(500).json({ error: 'Failed to fetch creators' });
  }
};

// GET /api/analytics/trending-videos  — NEW: real trending videos + hashtags
exports.getTrendingVideosAnalytics = async (req, res) => {
  try {
    const { categoryId, limit = 20, regionCode } = req.query;
    const live = await fetchLiveAnalytics(categoryId || '', regionCode);
    const videos = live ? live.videos : [];
    const hashtags = live ? live.trendingHashtags : [];
    res.json({
      success: true,
      videos: videos.slice(0, parseInt(limit)),
      hashtags,
      categoryMap: CATEGORY_MAP,
      total: videos.length,
    });
  } catch (err) {
    console.error('Trending videos analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch trending videos' });
  }
};
