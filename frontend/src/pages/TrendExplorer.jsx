import { useEffect, useState, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import { analyticsAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Search, TrendingUp, Hash, Users, Play, Eye, ThumbsUp,
  MessageSquare, ExternalLink, RefreshCw, Flame, Layers,
  BarChart2, ChevronRight, Star,
} from 'lucide-react';

// ─── YouTube category options ─────────────────────────
const CATEGORIES = [
  { label: 'All Trending', id: '' },
  { label: 'Entertainment', id: '24' },
  { label: 'Music', id: '10' },
  { label: 'Gaming', id: '20' },
  { label: 'Science & Tech', id: '28' },
  { label: 'Education', id: '27' },
  { label: 'News & Politics', id: '25' },
  { label: 'Sports', id: '17' },
  { label: 'Comedy', id: '23' },
  { label: 'How-to & Style', id: '26' },
];

// ─── Region Options ───────────────────────────────────
const REGIONS = [
  { label: 'US (Global)', id: 'US' },
  { label: 'India', id: 'IN' },
  { label: 'UK', id: 'GB' },
  { label: 'Canada', id: 'CA' },
  { label: 'Australia', id: 'AU' },
  { label: 'Japan', id: 'JP' },
  { label: 'South Korea', id: 'KR' },
];

// ─── Helpers ──────────────────────────────────────────
function formatNum(n) {
  if (!n) return '0';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
}

const ACCENT_COLORS = [
  '#7c3aed','#2563eb','#059669','#d97706',
  '#dc2626','#db2777','#0891b2','#65a30d',
  '#9333ea','#0f766e',
];

// ─── Video Card ───────────────────────────────────────
function VideoCard({ video, index }) {
  const [imgErr, setImgErr] = useState(false);
  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      className="glass group hover:border-brand-600/40 transition-all duration-300 overflow-hidden flex flex-col"
      style={{ animationDelay: `${index * 40}ms`, animationFillMode: 'both' }}
    >
      {/* Thumbnail */}
      <div className="relative overflow-hidden aspect-video bg-dark-400">
        {!imgErr && video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgErr(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-900 to-dark-400">
            <Play className="w-12 h-12 text-brand-400 opacity-50" />
          </div>
        )}
        {/* Rank Badge */}
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-lg">
          #{index + 1}
        </div>
        {/* Category */}
        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-brand-300 text-xs px-2 py-1 rounded-lg">
          {video.category}
        </div>
        {/* Play Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-white/0 group-hover:bg-white/20 flex items-center justify-center transition-all scale-75 group-hover:scale-100">
            <Play className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2 group-hover:text-brand-300 transition-colors mb-2">
          {video.title}
        </h3>
        <p className="text-xs text-brand-400 font-medium mb-3 truncate">{video.channel}</p>

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-slate-500 mt-auto">
          <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{formatNum(video.views)}</span>
          <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" />{formatNum(video.likes)}</span>
          <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{formatNum(video.comments)}</span>
          <span className="ml-auto text-slate-600">{timeAgo(video.publishedAt)}</span>
        </div>

        {/* Hashtags */}
        {video.hashtags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {video.hashtags.slice(0, 4).map(h => (
              <span key={h} className="text-xs text-brand-400 bg-brand-900/30 px-1.5 py-0.5 rounded font-mono">
                {h.startsWith('#') ? h : `#${h}`}
              </span>
            ))}
          </div>
        )}
      </div>
    </a>
  );
}

// ─── Hashtag Cloud ────────────────────────────────────
function HashtagCloud({ hashtags, search }) {
  const filtered = hashtags.filter(h =>
    !search || h.tag.toLowerCase().includes(search.toLowerCase())
  );

  if (filtered.length === 0)
    return <p className="text-center text-slate-500 py-16">No hashtags found.</p>;

  const max = Math.max(...filtered.map(h => h.count), 1);

  return (
    <div className="glass p-6">
      <p className="text-xs text-slate-500 mb-5 uppercase tracking-wide font-medium">
        {filtered.length} trending hashtags from YouTube's Most Popular videos
      </p>
      <div className="flex flex-wrap gap-3">
        {filtered.map((h, i) => {
          const size = 0.7 + (h.count / max) * 0.8; // 0.7 → 1.5 rem
          const color = ACCENT_COLORS[i % ACCENT_COLORS.length];
          return (
            <a
              key={h.tag}
              href={`https://www.youtube.com/hashtag/${h.tag.replace('#', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all hover:scale-105 hover:shadow-lg"
              style={{
                fontSize: `${size}rem`,
                background: `${color}15`,
                color,
                borderColor: `${color}40`,
              }}
            >
              {h.tag}
              <span className="text-xs opacity-60 font-normal">
                ({h.count})
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

import { Bookmark, BookmarkCheck } from 'lucide-react';

// ─── Creator Row ──────────────────────────────────────
function CreatorRow({ c, index, isSaved, onToggle }) {
  return (
    <tr
      className="border-b border-white/5 hover:bg-white/3 transition-colors"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <td className="px-5 py-3">
        <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold
          ${c.rank === 1 ? 'bg-amber-500/20 text-amber-400' :
            c.rank === 2 ? 'bg-slate-400/20 text-slate-300' :
            c.rank === 3 ? 'bg-orange-600/20 text-orange-400' : 'bg-dark-400 text-slate-500'}`}>
          {c.rank}
        </span>
      </td>
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${ACCENT_COLORS[index % ACCENT_COLORS.length]}, #2563eb)` }}>
            {(c.name?.[0] || '?').toUpperCase()}
          </div>
          <span className="font-medium text-white text-sm truncate max-w-[180px]">{c.name}</span>
        </div>
      </td>
      <td className="px-5 py-3 text-slate-300 text-sm">{c.subscribers}</td>
      <td className="px-5 py-3 text-slate-300 text-sm">{c.avgViews}</td>
      <td className="px-5 py-3">
        <span className="badge-blue text-xs">{c.niche}</span>
      </td>
      <td className="px-5 py-3 font-semibold text-emerald-400 text-sm">{c.growth}</td>
      <td className="px-5 py-3 text-right">
        <button onClick={() => onToggle(c)} className={`p-2 rounded-lg transition-colors ${isSaved ? 'text-brand-400 bg-brand-500/10' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}>
          {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        </button>
      </td>
    </tr>
  );
}

// ─── Topic Card ───────────────────────────────────────
function TopicCard({ topic, index }) {
  const color = ACCENT_COLORS[index % ACCENT_COLORS.length];
  return (
    <div className="glass p-5 group hover:border-brand-600/30 transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
          style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
          {topic.category}
        </span>
        <span className="text-xs font-bold text-emerald-400">{topic.growth}</span>
      </div>
      <h3 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors leading-snug">
        {topic.topic}
      </h3>
      <div className="mt-3">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Trend Score</span>
          <span className="font-semibold text-white">{topic.score}/100</span>
        </div>
        <div className="h-1.5 rounded-full bg-dark-400 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${topic.score}%`, background: `linear-gradient(90deg, ${color}, #60a5fa)` }} />
        </div>
      </div>
      <div className="flex gap-3 mt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />{formatNum(topic.searches)} searches</span>
        <span className="flex items-center gap-1"><Layers className="w-3 h-3" />{formatNum(topic.videos)} videos</span>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────
export default function TrendExplorer() {
  const { user, updateProfile } = useAuth();
  const [tab, setTab] = useState('videos');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [region, setRegion] = useState(REGIONS[0]);
  const [search, setSearch] = useState('');
  const [kwFilter, setKwFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [videos, setVideos] = useState([]);
  const [hashtags, setHashtags] = useState([]);
  const [topics, setTopics] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [creators, setCreators] = useState([]);
  const [savedChannels, setSavedChannels] = useState(user?.savedChannels || []);

  useEffect(() => {
    setSavedChannels(user?.savedChannels || []);
  }, [user?.savedChannels]);

  const handleToggleChannel = async (c) => {
    try {
      const res = await authAPI.toggleSavedChannel({ channelId: c.channelId || c.name, channelName: c.name, thumbnail: c.thumbnail || '' });
      if (res.data.success) {
        setSavedChannels(res.data.savedChannels);
      }
    } catch (err) {
      toast.error('Failed to save channel');
    }
  };

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [tvRes, topicsRes, kwRes, creatorsRes] = await Promise.allSettled([
        analyticsAPI.getTrendingVideos(category.id || undefined, 24, region.id),
        analyticsAPI.getTrendingTopics(category.label === 'All Trending' ? undefined : category.label, undefined, region.id),
        analyticsAPI.getKeywords(kwFilter, region.id),
        analyticsAPI.getTopCreators(region.id),
      ]);

      if (tvRes.status === 'fulfilled') {
        setVideos(tvRes.value.data.videos || []);
        setHashtags(tvRes.value.data.hashtags || []);
      }
      if (topicsRes.status === 'fulfilled') setTopics(topicsRes.value.data.topics || []);
      if (kwRes.status === 'fulfilled') setKeywords(kwRes.value.data.keywords || []);
      if (creatorsRes.status === 'fulfilled') setCreators(creatorsRes.value.data.creators || []);
    } catch (e) {
      console.error('TrendExplorer load error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category, kwFilter, region]);

  useEffect(() => { load(); }, [load]);

  const filteredVideos = videos.filter(v =>
    !search || v.title.toLowerCase().includes(search.toLowerCase()) ||
    v.channel.toLowerCase().includes(search.toLowerCase())
  );
  const filteredTopics = topics.filter(t => !search || t.topic.toLowerCase().includes(search.toLowerCase()));
  const filteredKw = keywords.filter(k =>
    (!search || k.keyword.toLowerCase().includes(search.toLowerCase()))
  );

  const TABS = [
    { id: 'videos', label: 'Trending Videos', icon: Play },
    { id: 'hashtags', label: 'Hashtags', icon: Hash },
    { id: 'topics', label: 'Topics', icon: Flame },
    { id: 'keywords', label: 'Keywords', icon: BarChart2 },
    { id: 'creators', label: 'Creators', icon: Users },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="page-title">🔍 Trend Explorer</h1>
            <p className="page-subtitle">
              Live YouTube trending data — videos, hashtags, topics & top creators
            </p>
          </div>
          <button
            onClick={() => load(true)}
            disabled={refreshing || loading}
            className="btn-secondary flex items-center gap-2 px-4 py-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>

        {/* Controls bar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Tab switcher */}
          <div className="flex rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium capitalize transition-all
                  ${tab === t.id ? 'bg-brand-700 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                <t.icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>

          {/* Region selector */}
          <select value={region.id} onChange={e => setRegion(REGIONS.find(r => r.id === e.target.value))} className="input-dark py-2 w-auto border border-white/10 rounded-xl text-sm font-medium outline-none hover:border-brand-600/50 transition-colors focus:border-brand-500">
            {REGIONS.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>

          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="text" placeholder="Search…" value={search}
              onChange={e => setSearch(e.target.value)} className="input-dark pl-9 py-2" />
          </div>

          {/* Category (for videos & topics) */}
          {(tab === 'videos' || tab === 'topics' || tab === 'hashtags') && (
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <button key={c.id} onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                    ${category.id === c.id ? 'bg-brand-700 text-white' : 'text-slate-400 border border-white/10 hover:border-brand-600/50 hover:text-white'}`}>
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {/* Keyword trend filter */}
          {tab === 'keywords' && (
            <select value={kwFilter} onChange={e => setKwFilter(e.target.value)} className="input-dark py-2 w-auto">
              <option value="all">All Trends</option>
              <option value="rising">Rising</option>
              <option value="stable">Stable</option>
              <option value="falling">Falling</option>
            </select>
          )}
        </div>

        {/* ── Loading ── */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-brand-700/30" />
              <div className="absolute inset-0 rounded-full border-4 border-brand-400 border-t-transparent animate-spin" />
            </div>
            <div className="text-center">
              <p className="text-white font-semibold">Fetching live YouTube data…</p>
              <p className="text-slate-500 text-sm mt-1">Pulling real-time trending data from YouTube API</p>
            </div>
          </div>
        )}

        {/* ── VIDEOS TAB ── */}
        {!loading && tab === 'videos' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-400">
                Showing <span className="text-white font-semibold">{filteredVideos.length}</span> trending videos
                {category.label !== 'All Trending' && <> in <span className="text-brand-300">{category.label}</span></>}
              </p>
              <a href="https://www.youtube.com/feed/trending" target="_blank" rel="noopener noreferrer"
                className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
                View on YouTube <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredVideos.map((v, i) => <VideoCard key={v.id} video={v} index={i} />)}
              {filteredVideos.length === 0 && (
                <div className="col-span-full text-center py-20 text-slate-500">
                  No trending videos found. Try a different category.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── HASHTAGS TAB ── */}
        {!loading && tab === 'hashtags' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                <span className="text-white font-semibold">{hashtags.length}</span> hashtags extracted from YouTube's Most Popular
              </p>
            </div>
            <HashtagCloud hashtags={hashtags} search={search} />
          </div>
        )}

        {/* ── TOPICS TAB ── */}
        {!loading && tab === 'topics' && (
          <div>
            <p className="text-sm text-slate-400 mb-4">
              <span className="text-white font-semibold">{filteredTopics.length}</span> trending topics derived from YouTube activity
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredTopics.map((t, i) => <TopicCard key={t.id ?? i} topic={t} index={i} />)}
              {filteredTopics.length === 0 && (
                <div className="col-span-full text-center py-16 text-slate-500">No topics found for "{search}"</div>
              )}
            </div>
          </div>
        )}

        {/* ── KEYWORDS TAB ── */}
        {!loading && tab === 'keywords' && (
          <div className="glass p-6 space-y-0">
            <div className="grid grid-cols-4 text-xs text-slate-500 font-medium uppercase tracking-wide pb-3 border-b border-white/5">
              <span>Keyword</span>
              <span className="text-center">Monthly Vol.</span>
              <span className="text-center">Trend</span>
              <span className="text-right">CPC</span>
            </div>
            {filteredKw.map((k, i) => {
              const trendColor = k.trend === 'rising' ? '#10b981' : k.trend === 'falling' ? '#ef4444' : '#6b7280';
              return (
                <div key={k.keyword ?? i} className="grid grid-cols-4 items-center py-3 border-b border-white/5 hover:bg-white/3 transition-colors">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-brand-400 flex-shrink-0" />
                    <span className="text-sm text-white font-medium">{k.keyword}</span>
                  </div>
                  <span className="text-sm text-slate-300 text-center">{formatNum(k.volume)}/mo</span>
                  <span className="text-center">
                    <span className="badge text-xs" style={{ background: `${trendColor}20`, color: trendColor, border: `1px solid ${trendColor}40` }}>
                      {k.trend}
                    </span>
                  </span>
                  <span className="text-sm text-slate-400 text-right">{k.cpc}</span>
                </div>
              );
            })}
            {filteredKw.length === 0 && (
              <p className="text-center text-slate-500 py-12">No keywords found.</p>
            )}
          </div>
        )}

        {/* ── CREATORS TAB ── */}
        {!loading && tab === 'creators' && (
          <div className="glass overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-500 uppercase tracking-wide">
                  {['Rank', 'Creator', 'Subscribers', 'Avg Views', 'Niche', 'Growth', ''].map((h, i) => (
                    <th key={i} className="text-left px-5 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {creators.map((c, i) => {
                  const isSaved = savedChannels.some(sc => sc.channelId === (c.channelId || c.name));
                  return <CreatorRow key={c.rank ?? i} c={c} index={i} isSaved={isSaved} onToggle={handleToggleChannel} />;
                })}
                {creators.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-slate-500 py-12">No creator data available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

      </main>
    </div>
  );
}
