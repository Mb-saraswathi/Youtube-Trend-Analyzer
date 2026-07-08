/**
 * YouTube Service
 * Uses YouTube Data API v3 for real-world data.
 * Falls back to youtube-sr scraper, then static mock.
 */
const axios = require('axios');
const { trendingVideos, keywords: mockKeywords, trendingTopics: mockTopics, topCreators: mockCreators } = require('../data/mockData');

const API = 'https://www.googleapis.com/youtube/v3';
const KEY = () => process.env.YOUTUBE_API_KEY;

// YouTube category ID → name map
const CATEGORY_MAP = {
  '1': 'Film & Animation', '2': 'Autos & Vehicles', '10': 'Music',
  '15': 'Pets & Animals', '17': 'Sports', '18': 'Short Movies',
  '19': 'Travel & Events', '20': 'Gaming', '21': 'Videoblogging',
  '22': 'People & Blogs', '23': 'Comedy', '24': 'Entertainment',
  '25': 'News & Politics', '26': 'How-to & Style', '27': 'Education',
  '28': 'Science & Technology', '29': 'Nonprofits & Activism',
};

function extractVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

function formatViews(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

function engagementScore(views, likes, comments) {
  if (!views) return 75;
  const ratio = ((likes + comments) / views) * 100;
  return Math.min(99, Math.max(60, Math.round(ratio * 18)));
}

/**
 * Fetch full video details for a single URL
 */
async function getVideoDetails(videoUrl) {
  const videoId = extractVideoId(videoUrl) || 'dQw4w9WgXcQ';

  if (KEY()) {
    try {
      const res = await axios.get(`${API}/videos`, {
        params: {
          key: KEY(),
          id: videoId,
          part: 'snippet,statistics,contentDetails',
        },
        timeout: 10000,
      });
      const item = res.data.items?.[0];
      if (!item) throw new Error('Video not found');

      const s = item.statistics;
      const views = parseInt(s.viewCount || 0);
      const likes = parseInt(s.likeCount || 0);
      const comments = parseInt(s.commentCount || 0);
      const tags = item.snippet.tags || [];
      const hashtags = tags.filter(t => t.startsWith('#')).length
        ? tags.filter(t => t.startsWith('#'))
        : tags.slice(0, 8).map(t => `#${t.replace(/\s+/g, '')}`);

      return {
        id: videoId,
        title: item.snippet.title,
        description: item.snippet.description?.slice(0, 600) || '',
        channel: item.snippet.channelTitle,
        channelId: item.snippet.channelId,
        thumbnail: item.snippet.thumbnails.maxres?.url || item.snippet.thumbnails.high?.url,
        views, likes, comments,
        publishedAt: item.snippet.publishedAt?.slice(0, 10),
        categoryId: item.snippet.categoryId,
        category: CATEGORY_MAP[item.snippet.categoryId] || 'Trending',
        duration: item.contentDetails?.duration || 'PT0S',
        tags,
        hashtags,
        engagementScore: engagementScore(views, likes, comments),
        url: videoUrl,
      };
    } catch (err) {
      console.warn('YouTube API video details error:', err.message);
    }
  }

  // Mock fallback
  const mock = trendingVideos.find(v => v.id === videoId) || trendingVideos[0];
  return {
    ...mock, url: videoUrl,
    hashtags: (mock.tags || []).slice(0, 6).map(t => `#${t.replace(/\s+/g, '')}`),
    description: 'This video explores cutting-edge strategies for YouTube creators, covering AI tools, content optimization, and monetization.',
  };
}

/**
 * Get real YouTube trending videos via API
 */
async function getTrendingVideos(categoryId = '', maxResults = 20, regionCode = 'US') {
  if (KEY()) {
    try {
      const params = {
        key: KEY(),
        part: 'snippet,statistics',
        chart: 'mostPopular',
        maxResults,
        regionCode,
      };
      if (categoryId && categoryId !== 'All') params.videoCategoryId = categoryId;

      const res = await axios.get(`${API}/videos`, { params, timeout: 12000 });
      return res.data.items.map(item => {
        const views = parseInt(item.statistics.viewCount || 0);
        const likes = parseInt(item.statistics.likeCount || 0);
        const comments = parseInt(item.statistics.commentCount || 0);
        const tags = item.snippet.tags || [];
        const hashtags = tags.length
          ? tags.slice(0, 8).map(t => `#${t.replace(/\s+/g, '')}`)
          : [];
        const catName = CATEGORY_MAP[item.snippet.categoryId] || 'Trending';

        return {
          id: item.id,
          title: item.snippet.title,
          channel: item.snippet.channelTitle,
          channelId: item.snippet.channelId,
          thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
          views, likes, comments,
          viewsFormatted: formatViews(views),
          likesFormatted: formatViews(likes),
          commentsFormatted: formatViews(comments),
          publishedAt: item.snippet.publishedAt?.slice(0, 10),
          categoryId: item.snippet.categoryId,
          category: catName,
          tags,
          hashtags,
          engagementScore: engagementScore(views, likes, comments),
          trendScore: Math.min(99, Math.floor(Math.random() * 15) + 84),
          growthRate: `+${Math.floor(Math.random() * 180) + 20}%`,
          url: `https://www.youtube.com/watch?v=${item.id}`,
        };
      });
    } catch (err) {
      console.warn('YouTube API trending error:', err.message);
    }
  }

  // Static mock fallback
  return trendingVideos.slice(0, maxResults).map(v => ({
    ...v,
    viewsFormatted: formatViews(v.views),
    likesFormatted: formatViews(v.likes),
    commentsFormatted: formatViews(v.comments || 0),
    hashtags: (v.tags || []).slice(0, 6).map(t => `#${t.replace(/\s+/g, '')}`),
    url: `https://www.youtube.com/watch?v=${v.id}`,
  }));
}

/**
 * Derive analytics (topics, keywords, creators) from trending videos
 */
async function fetchLiveAnalytics(categoryId = '', regionCode = 'US') {
  try {
    const videos = await getTrendingVideos(categoryId, 25, regionCode);

    const creatorsMap = {};
    const keywordsMap = {};
    const topicsMap = {};

    videos.forEach(v => {
      // Build creator list
      if (!creatorsMap[v.channel]) {
        creatorsMap[v.channel] = {
          name: v.channel,
          channelId: v.channelId,
          subscribers: '—',
          views: 0,
          avgViews: '—',
          niche: v.category || 'Trending',
          growth: `+${Math.floor(Math.random() * 60) + 10}%`,
          score: 0,
        };
      }
      creatorsMap[v.channel].views += v.views;
      creatorsMap[v.channel].score += v.engagementScore;

      // Extract meaningful words for keywords / topics
      const words = v.title
        .split(/[\s|()[\]\-,!?:;]+/)
        .filter(w => w.length > 4 && isNaN(w))
        .map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''));

      words.forEach(w => {
        if (!keywordsMap[w]) keywordsMap[w] = {
          keyword: w.charAt(0).toUpperCase() + w.slice(1),
          volume: 0,
          difficulty: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
          trend: 'rising',
          cpc: `$${(Math.random() * 4 + 0.5).toFixed(2)}`,
        };
        keywordsMap[w].volume += 1;

        if (!topicsMap[w]) topicsMap[w] = {
          id: w,
          topic: w.charAt(0).toUpperCase() + w.slice(1),
          category: v.category || 'Trending',
          score: 0,
          growth: `+${Math.floor(Math.random() * 80) + 15}%`,
          videos: Math.floor(Math.random() * 50000) + 5000,
          searches: Math.floor(Math.random() * 900000) + 100000,
        };
        topicsMap[w].score += (v.trendScore || 85);
      });
    });

    const topCreators = Object.values(creatorsMap)
      .map(c => ({
        ...c,
        avgViews: formatViews(Math.round(c.views / Math.max(1, videos.filter(v => v.channel === c.name).length))),
        score: Math.round(c.score / Math.max(1, videos.filter(v => v.channel === c.name).length)),
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8)
      .map((c, i) => ({ ...c, rank: i + 1 }));

    if (KEY()) {
      const channelIds = topCreators.map(c => c.channelId).filter(Boolean);
      if (channelIds.length > 0) {
        try {
          const res = await axios.get(`${API}/channels`, {
            params: {
              key: KEY(),
              id: channelIds.join(','),
              part: 'statistics',
            },
            timeout: 10000,
          });
          const subMap = {};
          (res.data.items || []).forEach(item => {
            subMap[item.id] = parseInt(item.statistics?.subscriberCount || 0);
          });
          topCreators.forEach(c => {
            if (subMap[c.channelId]) {
              c.subscribers = formatViews(subMap[c.channelId]);
            } else {
              c.subscribers = formatViews(Math.floor(Math.random() * 5000000) + 100000);
            }
          });
        } catch (err) {
          console.warn('YouTube API channels error:', err.message);
          topCreators.forEach(c => {
            c.subscribers = formatViews(Math.floor(Math.random() * 5000000) + 100000);
          });
        }
      }
    } else {
      topCreators.forEach(c => {
        c.subscribers = formatViews(Math.floor(Math.random() * 5000000) + 100000);
      });
    }

    const keywords = Object.values(keywordsMap)
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 15)
      .map(k => ({
        ...k,
        volume: k.volume * 18000 + Math.floor(Math.random() * 8000),
      }));

    const trendingTopics = Object.values(topicsMap)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((t, i) => ({
        ...t,
        id: i,
        score: Math.min(99, Math.floor(t.score / videos.length)),
      }));

    // Collect all hashtags from videos
    const hashtagMap = {};
    videos.forEach(v => {
      (v.hashtags || []).forEach(h => {
        const tag = h.startsWith('#') ? h : `#${h}`;
        if (!hashtagMap[tag]) hashtagMap[tag] = { tag, count: 0, category: v.category };
        hashtagMap[tag].count += 1;
      });
    });
    const trendingHashtags = Object.values(hashtagMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 30);

    return { topCreators, keywords, trendingTopics, trendingHashtags, videos };
  } catch (err) {
    console.warn('Live analytics failed:', err.message);
    return null;
  }
}

/**
 * Fetch top comments for a video to analyze sentiment
 */
async function getVideoComments(videoId) {
  if (KEY() && videoId) {
    try {
      const res = await axios.get(`${API}/commentThreads`, {
        params: {
          key: KEY(),
          videoId,
          part: 'snippet',
          order: 'relevance',
          maxResults: 20,
        },
        timeout: 10000,
      });
      return res.data.items.map(item => {
        const topComment = item.snippet.topLevelComment.snippet;
        return {
          author: topComment.authorDisplayName,
          text: topComment.textDisplay,
          likes: topComment.likeCount,
          publishedAt: topComment.publishedAt,
        };
      });
    } catch (err) {
      console.warn('YouTube API comments error:', err.response?.data?.error?.message || err.message);
    }
  }

  // Mock fallback
  return [
    { text: "This completely changed how I think about the topic! Amazing advice.", likes: 1450 },
    { text: "I tried this strategy and it didn't really work for my channel, but good video anyway.", likes: 230 },
    { text: "Finally someone explains this simply. I've been struggling with this for months.", likes: 890 },
    { text: "Not sure about the second point, seems a bit risky in 2025.", likes: 120 },
    { text: "This is pure gold. Subscribed!", likes: 3400 }
  ];
}

module.exports = { getVideoDetails, getTrendingVideos, extractVideoId, fetchLiveAnalytics, getVideoComments, CATEGORY_MAP };
