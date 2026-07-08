import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import { adminAPI } from '../services/api';
import { Users, FileText, Zap, Clock, TrendingUp, Server, Activity } from 'lucide-react';

function StatCard({ icon: Icon, label, value, sub, color, index }) {
  return (
    <div className="kpi-card animate-slide-up" style={{ animationDelay:`${index*70}ms`, animationFillMode:'both' }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">{label}</p>
          <p className="stat-number">{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background:`${color}20`, border:`1px solid ${color}40` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl opacity-50"
        style={{ background:`linear-gradient(90deg,${color},transparent)` }} />
    </div>
  );
}

const planColors = { pro: '#7c3aed', enterprise: '#d97706', free: '#6b7280' };
const planBadge  = { pro: 'badge-purple', enterprise: 'badge-amber', free: 'text-slate-500 bg-slate-800/50 border-slate-700/50 badge' };

export default function AdminPanel() {
  const [data, setData]   = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminAPI.stats(), adminAPI.users()])
      .then(([s, u]) => { setData(s.data); setUsers(u.data.users || []); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex h-screen"><Sidebar />
      <div className="flex-1 flex items-center justify-center"><LoadingSpinner size="lg" text="Loading admin data…" /></div>
    </div>
  );

  const { stats = {}, recentActivity = [] } = data || {};

  const statCards = [
    { icon: Users,    label: 'Total Users',       value: stats.totalUsers?.toLocaleString(),   sub: `${stats.activeUsers} active`,      color: '#7c3aed' },
    { icon: Activity, label: 'New Today',          value: `+${stats.newUsersToday}`,            sub: 'Registrations today',              color: '#2563eb' },
    { icon: FileText, label: 'Reports Generated',  value: stats.totalReports?.toLocaleString(), sub: `${stats.reportsToday} today`,     color: '#059669' },
    { icon: Zap,      label: 'API Calls Total',    value: stats.apiCallsTotal?.toLocaleString(),sub: `${stats.apiCallsToday} today`,    color: '#d97706' },
    { icon: Clock,    label: 'Avg Response Time',  value: stats.avgResponseTime,                sub: 'Last 24 hours',                   color: '#0891b2' },
    { icon: Server,   label: 'Uptime',             value: stats.uptime,                         sub: 'Last 30 days',                    color: '#10b981' },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="animate-fade-in">
          <h1 className="page-title">🛠️ Admin Panel</h1>
          <p className="page-subtitle">Platform health, user activity, and API usage overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
          {statCards.map((c, i) => <StatCard key={c.label} {...c} index={i} />)}
        </div>

        {/* Activity + Users row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="glass p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-brand-400" />
              <h3 className="font-semibold text-white">Recent Activity</h3>
              <span className="glow-dot-green ml-auto" />
            </div>
            <div className="space-y-3">
              {recentActivity.map((a, i) => (
                <div key={a.id} className="flex items-start gap-3 animate-slide-up"
                  style={{ animationDelay:`${i*60}ms`, animationFillMode:'both' }}>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
                    {a.user?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white truncate">{a.user}</p>
                    <p className="text-xs text-slate-500">
                      <span className="text-brand-400">{a.action}</span> · {a.target}
                    </p>
                  </div>
                  <span className="text-xs text-slate-600 flex-shrink-0">{a.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* API Usage */}
          <div className="glass p-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-amber-400" />
              <h3 className="font-semibold text-white">API Usage Breakdown</h3>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Video Analysis',     used: 4821, limit: 10000, color: '#7c3aed' },
                { label: 'Trend Research',     used: 2340, limit: 5000,  color: '#2563eb' },
                { label: 'Content Generation', used: 1890, limit: 5000,  color: '#059669' },
                { label: 'Analytics Queries',  used: 9241, limit: 20000, color: '#d97706' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                    <span>{item.label}</span>
                    <span className="font-mono text-white">{item.used.toLocaleString()} / {item.limit.toLocaleString()}</span>
                  </div>
                  <div className="h-2 rounded-full bg-dark-400 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000"
                      style={{ width:`${(item.used/item.limit)*100}%`, background:`linear-gradient(90deg,${item.color},${item.color}99)` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="glass overflow-hidden">
          <div className="flex items-center gap-2 p-5 border-b border-white/5">
            <Users className="w-5 h-5 text-brand-400" />
            <h3 className="font-semibold text-white">User Management</h3>
            <span className="badge-purple ml-2">{users.length} users</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500 uppercase tracking-wide">
                {['User','Email','Plan','Joined','Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u._id || i} className="border-b border-white/5 hover:bg-white/3 transition-colors animate-slide-up"
                  style={{ animationDelay:`${i*50}ms`, animationFillMode:'both' }}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                        style={{ background:'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
                        {(u.name || u.email)?.[0]?.toUpperCase()}
                      </div>
                      <span className="text-white font-medium">{u.name || '—'}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-400">{u.email}</td>
                  <td className="px-5 py-4">
                    <span className={planBadge[u.plan] || planBadge.free}>
                      {u.plan || 'free'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500 text-xs">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button className="badge-blue cursor-pointer hover:opacity-80 transition-opacity">View</button>
                      <button className="badge-red cursor-pointer hover:opacity-80 transition-opacity">Suspend</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
