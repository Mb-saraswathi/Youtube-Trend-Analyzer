const { getVideoDetails, getTrendingVideos } = require('../services/youtubeService');
const { analyzeVideo } = require('../services/llmService');

// POST /api/youtube/analyze
exports.analyzeVideo = async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'YouTube URL is required' });

    const videoData = await getVideoDetails(url);
    const aiAnalysis = await analyzeVideo(videoData);

    res.json({
      success: true,
      video: videoData,
      analysis: aiAnalysis,
      analyzedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Video analysis error:', err);
    res.status(500).json({ error: 'Failed to analyze video. Please check the URL and try again.' });
  }
};

// GET /api/youtube/trending  — uses real YouTube API
exports.getTrending = async (req, res) => {
  try {
    const { limit = 10, category } = req.query;
    const videos = await getTrendingVideos(category || '', parseInt(limit));
    res.json({
      success: true,
      videos,
      total: videos.length,
    });
  } catch (err) {
    console.error('Trending videos error:', err);
    res.status(500).json({ error: 'Failed to fetch trending videos' });
  }
};
