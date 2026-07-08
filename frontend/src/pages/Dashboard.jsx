import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import VideoCard from '../components/VideoCard';
import ChartCard from '../components/ChartCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { analyticsAPI, youtubeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp, Eye, ThumbsUp, MessageSquare, Zap, ArrowRight, BarChart3, Download } from 'lucide-react';

const COLORS = ['#7c3aed', '#2563eb', '#059669', '#d97706', '#dc2626', '#db2777', '#0891b2', '#65a30d'];

function KpiCard({ label, value, sub, icon: Icon, color, index }) {
  return (
    <div className="kpi-card animate-slide-up" style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'both' }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
          <p className="stat-number">{value}</p>
          {sub && <p className="text-xs text-emerald-400 mt-1 font-semibold">{sub}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}20`, border: `1px solid ${color}40` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl opacity-50"
        style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData]     = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsAPI.getOverview(),
      youtubeAPI.getTrending({ limit: 6 }),
    ]).then(([ov, vd]) => {
      setData(ov.data);
      setVideos(vd.data.videos || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading Dashboard…" />
      </div>
    </div>
  );

  const handleExport = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify({ overview: data, videos }, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = `TrendVision_Report_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const kpis = [
    { label: 'Videos Analyzed',    value: '284K+', sub: '+12% this week',    icon: Eye,          color: '#7c3aed' },
    { label: 'Trending Topics',     value: data?.stats?.trendingTopicsTracked || 12, sub: '6 rising fast', icon: TrendingUp,  color: '#2563eb' },
    { label: 'Avg Engagement',      value: `${data?.stats?.avgEngagementScore || 87.4}`,  sub: 'Above average',  icon: ThumbsUp,   color: '#059669' },
    { label: 'Categories Tracked',  value: data?.stats?.categoriesMonitored || 8, sub: 'All niches',    icon: BarChart3,   color: '#d97706' },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="page-title">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
              <span className="gradient-text">{user?.name?.split(' ')[0] || 'Creator'}</span> 👋
            </h1>
            <p className="page-subtitle">Here's what's trending on YouTube right now.</p>
          </div>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium rounded-lg transition-colors shadow-[0_0_15px_rgba(124,58,237,0.3)]">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map((k, i) => <KpiCard key={k.label} {...k} index={i} />)}
        </div>

        {/* Charts row */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Views Growth (spans 2 cols) */}
          <ChartCard title="Views Growth" subtitle="Monthly YouTube views across trending content" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data?.viewsGrowth || []} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `${(v/1e6).toFixed(0)}M`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${(v/1e6).toFixed(1)}M views`]} />
                <Line type="monotone" dataKey="views" stroke="#7c3aed" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="projected" stroke="#2563eb" strokeWidth={2} dot={false} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Sentiment Pie */}
          <ChartCard title="Audience Sentiment" subtitle="Comment analysis across trending videos">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={data?.sentiment || []} cx="50%" cy="50%" innerRadius={60} outerRadius={85}
                  paddingAngle={3} dataKey="value">
                  {(data?.sentiment || []).map((entry, i) => (
                    <Cell key={i} fill={entry.color || COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${v}%`]} />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Categories + Trending Videos row */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Categories Bar */}
          <ChartCard title="Trending Categories" subtitle="Video count by category">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={(data?.categories || []).slice(0, 6)} layout="vertical"
                margin={{ top: 0, right: 10, left: 30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v/1000).toFixed(0)}K`} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={70} />
                <Tooltip formatter={(v) => [`${v.toLocaleString()} videos`]} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {(data?.categories || []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Trending Videos */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">🔥 Trending Now</h3>
              <Link to="/trend-explorer" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {videos.slice(0, 4).map((v, i) => <VideoCard key={v.id} video={v} index={i} />)}
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { to: '/video-analyzer',    label: 'Analyze a Video',      desc: 'Paste any YouTube URL',              icon: '🎬', color: '#7c3aed' },
            { to: '/trend-agent',       label: 'Run AI Trend Agent',   desc: 'Launch 4-agent pipeline',            icon: '🤖', color: '#2563eb' },
            { to: '/content-generator', label: 'Generate Content',     desc: 'AI titles & hashtags',               icon: '✍️', color: '#059669' },
          ].map((a, i) => (
            <Link key={a.to} to={a.to}
              className="glass p-5 group hover:border-brand-600/30 transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}>
              <div className="text-2xl mb-3">{a.icon}</div>
              <h4 className="text-sm font-semibold text-white group-hover:text-brand-300 transition-colors">{a.label}</h4>
              <p className="text-xs text-slate-500 mt-1">{a.desc}</p>
              <div className="flex items-center gap-1 mt-3 text-xs font-medium" style={{ color: a.color }}>
                Get started <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
