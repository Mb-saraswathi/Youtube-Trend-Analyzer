/**
 * Agent 2: Trend Analysis Agent
 * Identifies rising topics, viral factors, and audience patterns.
 */

async function run(collectedData) {
  await simulateDelay(1500);

  const { videos, topics, keywords } = collectedData;

  const risingTopics = topics
    .filter((t) => parseFloat(t.growth) > 50)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((t) => ({ ...t, confidence: Math.floor(Math.random() * 15) + 85 }));

  const viralFactors = [
    { factor: 'Trending Topic Alignment', impact: 94, description: 'Videos covering AI tools are getting 3x average views' },
    { factor: 'Thumbnail CTR Optimization', impact: 87, description: 'High-contrast thumbnails with faces achieve 12-18% CTR' },
    { factor: 'Title Emotional Triggers', impact: 82, description: 'Curiosity-gap titles outperform descriptive ones by 67%' },
    { factor: 'Upload Timing', impact: 76, description: 'Thursday/Friday uploads see 24% higher initial velocity' },
    { factor: 'First 30-Second Hook', impact: 91, description: 'Videos with strong hooks retain 85%+ audience at 1-minute mark' },
    { factor: 'Comment Engagement Loops', impact: 79, description: 'Creator replies in first hour increase algorithm distribution' },
  ];

  const patterns = [
    'AI/Tech videos dominate top performers — avg engagement 94/100',
    'Videos under 20 minutes outperform long-form by 34% in completion rate',
    'Story-based narratives see 2.1x more shares than purely educational content',
    'Multi-part series generate 68% higher subscriber conversion',
    'Saturday morning uploads get highest views-per-hour in first 24h',
  ];

  const audienceInsights = {
    primaryAge: '25–34',
    topGeo: ['United States', 'India', 'United Kingdom', 'Canada', 'Australia'],
    peakHours: ['8–10 AM EST', '7–10 PM EST'],
    avgWatchTime: '14.2 minutes',
    returnViewerRate: '34%',
  };

  return {
    agentName: 'Trend Analysis Agent',
    status: 'completed',
    risingTopics,
    viralFactors,
    patterns,
    audienceInsights,
    trendScore: 96,
    analysisConfidence: 92,
  };
}

function simulateDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { run };
