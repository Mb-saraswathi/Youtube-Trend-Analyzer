/**
 * Agent 1: Data Collection Agent
 * Collects video metadata, channel stats, and engagement metrics.
 */
const { getTrendingVideos, fetchLiveAnalytics } = require('../services/youtubeService');

async function run(params = {}) {
  const { category, dateRange, maxResults = 10 } = params;

  await simulateDelay(1200);

  const videos = await getTrendingVideos(category, maxResults);
  const liveData = await fetchLiveAnalytics(category || 'Technology');
  const relevantTopics = liveData ? liveData.trendingTopics : [];
  const kws = liveData ? liveData.keywords : [];

  return {
    agentName: 'Data Collection Agent',
    status: 'completed',
    collected: {
      videosAnalyzed: videos.length,
      topicsIdentified: relevantTopics.length,
      keywordsScanned: kws.length,
      dataPoints: videos.length * 12,
    },
    videos,
    topics: relevantTopics,
    keywords: kws,
    metadata: {
      category: category || 'All Categories',
      dateRange: dateRange || 'Last 30 days',
      collectedAt: new Date().toISOString(),
    },
  };
}

function simulateDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { run };
