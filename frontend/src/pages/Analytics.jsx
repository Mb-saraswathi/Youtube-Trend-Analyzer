import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import ChartCard from '../components/ChartCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { analyticsAPI } from '../services/api';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';
import { TrendingUp, BarChart3, PieChart as PieIcon, Activity } from 'lucide-react';

const COLORS = ['#7c3aed','#2563eb','#059669','#d97706','#dc2626','#db2777','#0891b2','#65a30d'];

const keywordHeatData = [
  { subject: 'AI Tools',        A: 98 },
  { subject: 'Shorts',          A: 95 },
  { subject: 'Monetization',    A: 89 },
  { subject: 'SEO',             A: 82 },
  { subject: 'Viral Strategy',  A: 91 },
  { subject: 'Thumbnails',      A: 76 },
];

export default function Analytics() {
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('12m');

  useEffect(() => {
    analyticsAPI.getOverview()
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex h-screen"><Sidebar />
      <div className="flex-1 flex items-center justify-center"><LoadingSpinner size="lg" text="Loading analytics…" /></div>
    </div>
  );

  const filteredGrowth = (data?.viewsGrowth || []).slice(range === '3m' ? -3 : range === '6m' ? -6 : 0);

  const engagementData = (data?.categories || []).map((c) => ({
    name: c.name,
    avgViews: Math.round(c.avgViews / 1000),
    growth: parseFloat(c.growth),
  }));

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="page-title">📈 Advanced Analytics</h1>
            <p className="page-subtitle">Deep-dive visualizations across all YouTube trend dimensions</p>
          </div>
          {/* Range selector */}
          <div className="flex rounded-xl overflow-hidden border border-white/10">
            {['3m','6m','12m'].map((r) => (
              <button key={r} onClick={() => setRange(r)}
                className={`px-4 py-2 text-sm font-medium transition-all
                  ${range === r ? 'bg-brand-700 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 animate-slide-up">
          {[
            { icon: Activity,  label: 'Total Views (Tracked)',  value: '284M+',   color: '#7c3aed' },
            { icon: TrendingUp,label: 'Avg Trend Score',        value: '91.4',     color: '#2563eb' },
            { icon: BarChart3, label: 'Top Category Growth',   value: '+24%',      color: '#059669' },
            { icon: PieIcon,   label: 'Positive Sentiment',    value: '62%',       color: '#d97706' },
          ].map((k, i) => (
            <div key={k.label} className="kpi-card animate-slide-up" style={{ animationDelay: `${i*80}ms`, animationFillMode:'both' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">{k.label}</p>
                  <p className="stat-number">{k.value}</p>
                </div>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background:`${k.color}20`, border:`1px solid ${k.color}40` }}>
                  <k.icon className="w-5 h-5" style={{ color: k.color }} />
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl opacity-50"
                style={{ background:`linear-gradient(90deg,${k.color},transparent)` }} />
            </div>
          ))}
        </div>

        {/* Row 1: Line + Sentiment */}
        <div className="grid lg:grid-cols-3 gap-6">
          <ChartCard title="Views Growth Over Time" subtitle={`Last ${range} — actual vs projected`} className="lg:col-span-2"
            action={<span className="flex gap-4 text-xs text-slate-500"><span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-brand-500 inline-block"/>Actual</span><span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-blue-400 inline-block border-dashed"/>Projected</span></span>}>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={filteredGrowth} margin={{ top:5, right:10, left:-10, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize:11 }} />
                <YAxis tickFormatter={(v) => `${(v/1e6).toFixed(0)}M`} tick={{ fontSize:11 }} />
                <Tooltip formatter={(v,n) => [v ? `${(v/1e6).toFixed(1)}M` : '—', n]} />
                <Line type="monotone" dataKey="views"     stroke="#7c3aed" strokeWidth={2.5} dot={{ r:3, fill:'#7c3aed' }} connectNulls={false} />
                <Line type="monotone" dataKey="projected" stroke="#60a5fa" strokeWidth={2}   dot={false} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Sentiment Distribution" subtitle="Across trending video comments">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={data?.sentiment||[]} cx="50%" cy="45%" innerRadius={65} outerRadius={90}
                  paddingAngle={4} dataKey="value" label={({name,value}) => `${value}%`} labelLine={false}>
                  {(data?.sentiment||[]).map((e,i) => <Cell key={i} fill={e.color||COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${v}%`]} />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Row 2: Bar categories + Radar keywords */}
        <div className="grid lg:grid-cols-2 gap-6">
          <ChartCard title="Category Performance" subtitle="Avg views (K) and growth % by category">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={engagementData} margin={{ top:5, right:10, left:-10, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fontSize:10 }} angle={-20} textAnchor="end" height={45} />
                <YAxis yAxisId="left"  tick={{ fontSize:10 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize:10 }} unit="%" />
                <Tooltip />
                <Legend iconSize={8} />
                <Bar yAxisId="left"  dataKey="avgViews" name="Avg Views (K)" radius={[4,4,0,0]}>
                  {engagementData.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="growth" name="Growth %" stroke="#10b981" strokeWidth={2} dot={{ r:3 }} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Keyword Popularity Radar" subtitle="Relative search interest for top keywords">
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={keywordHeatData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize:11, fill:'#64748b' }} />
                <Radar name="Popularity" dataKey="A" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.25} strokeWidth={2} />
                <Tooltip formatter={(v) => [`${v}/100`, 'Score']} />
              </RadarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Row 3: Keyword Heatmap table */}
        <ChartCard title="Keyword Analysis Table" subtitle="Search volume, trend direction, and cost-per-click">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-500 uppercase tracking-wide">
                  {['Keyword','Monthly Volume','Trend','Difficulty','CPC','Score'].map((h) => (
                    <th key={h} className="text-left py-3 pr-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data?.keywords||[]).map((kw, i) => {
                  const trendColor = kw.trend === 'rising' ? '#10b981' : kw.trend === 'falling' ? '#ef4444' : '#6b7280';
                  const score = Math.round(kw.volume / 25000);
                  return (
                    <tr key={kw.keyword} className="border-b border-white/5 hover:bg-white/3 transition-colors animate-slide-up"
                      style={{ animationDelay:`${i*40}ms`, animationFillMode:'both' }}>
                      <td className="py-3 pr-4 font-medium text-white">#{kw.keyword}</td>
                      <td className="py-3 pr-4 text-slate-300">{(kw.volume/1000).toFixed(0)}K</td>
                      <td className="py-3 pr-4">
                        <span className="badge text-xs px-2 py-0.5 rounded-full"
                          style={{ background:`${trendColor}20`, color:trendColor, border:`1px solid ${trendColor}40` }}>
                          {kw.trend}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`badge text-xs ${kw.difficulty==='high' ? 'badge-red' : kw.difficulty==='medium' ? 'badge-amber' : 'badge-green'}`}>
                          {kw.difficulty}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-slate-300 font-mono">{kw.cpc}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-dark-400 overflow-hidden">
                            <div className="h-full rounded-full" style={{ width:`${Math.min(score,100)}%`, background:'linear-gradient(90deg,#7c3aed,#2563eb)' }} />
                          </div>
                          <span className="text-xs text-slate-400">{Math.min(score,100)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </main>
    </div>
  );
}
