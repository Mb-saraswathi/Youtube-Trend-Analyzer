import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { User, Mail, Shield, Calendar, BarChart3, FileText, Zap, Edit3, Save, X } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName]       = useState(user?.name || '');
  const [saving, setSaving]   = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await authAPI.update({ name });
      // Update localStorage
      const stored = JSON.parse(localStorage.getItem('trendiq_user') || '{}');
      localStorage.setItem('trendiq_user', JSON.stringify({ ...stored, name }));
      toast.success('Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const planConfig = {
    free:       { color: '#6b7280', label: 'Free',       bg: 'bg-slate-700/30 border-slate-600/50' },
    pro:        { color: '#7c3aed', label: 'Pro',        bg: 'bg-brand-900/30 border-brand-600/50' },
    enterprise: { color: '#d97706', label: 'Enterprise', bg: 'bg-amber-900/30 border-amber-600/50' },
  };
  const plan = planConfig[user?.plan] || planConfig.free;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h1 className="page-title">👤 Profile</h1>
          <p className="page-subtitle">Manage your account settings</p>
        </div>

        <div className="max-w-2xl space-y-6">
          {/* Avatar + Info */}
          <div className="glass p-8 animate-slide-up">
            <div className="flex items-start gap-6">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-black text-white"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)', boxShadow: '0 0 30px rgba(124,58,237,0.4)' }}>
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className={`absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-xs font-bold border ${plan.bg}`}
                  style={{ color: plan.color }}>
                  {plan.label}
                </div>
              </div>

              {/* Name + Email */}
              <div className="flex-1">
                {editing ? (
                  <div className="flex gap-2">
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      className="input-dark flex-1 text-lg font-bold"
                      autoFocus onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false); }} />
                    <button onClick={save} disabled={saving} className="btn-primary px-3 py-2">
                      <Save className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditing(false)} className="btn-secondary px-3 py-2">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-white">{user?.name}</h2>
                    <button onClick={() => setEditing(true)} className="btn-ghost px-2 py-1">
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <p className="text-slate-400 mt-1 flex items-center gap-2">
                  <Mail className="w-4 h-4" /> {user?.email}
                </p>
                <div className="flex gap-3 mt-3">
                  {user?.role === 'admin' && (
                    <span className="badge-amber"><Shield className="w-3 h-3" /> Admin</span>
                  )}
                  <span className="badge text-xs" style={{ background: `${plan.color}20`, color: plan.color, border: `1px solid ${plan.color}40` }}>
                    {plan.label} Plan
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 animate-slide-up delay-100">
            {[
              { icon: BarChart3, label: 'API Calls Used',      value: user?.apiCallsUsed || 0,       color: '#7c3aed' },
              { icon: FileText,  label: 'Reports Generated',   value: user?.reportsGenerated || 0,    color: '#2563eb' },
              { icon: Calendar,  label: 'Member Since',        value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US',{month:'short',year:'numeric'}) : 'Today', color: '#059669' },
            ].map((s) => (
              <div key={s.label} className="glass p-5 text-center">
                <s.icon className="w-6 h-6 mx-auto mb-2" style={{ color: s.color }} />
                <div className="text-2xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Account Details */}
          <div className="glass p-6 animate-slide-up delay-200">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-brand-400" /> Account Details
            </h3>
            <div className="space-y-3">
              {[
                { label: 'User ID',      value: user?.id || '—' },
                { label: 'Role',         value: user?.role || 'user' },
                { label: 'Last Login',   value: user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'N/A' },
                { label: 'Plan',         value: user?.plan || 'free' },
              ].map((d) => (
                <div key={d.label} className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-xs text-slate-500 uppercase tracking-wide font-medium">{d.label}</span>
                  <span className="text-sm text-slate-200 font-mono">{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="glass p-6 border border-red-500/20 animate-slide-up delay-300">
            <h3 className="font-semibold text-red-400 mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4" /> Danger Zone
            </h3>
            <p className="text-xs text-slate-500 mb-4">Logging out will clear your session. Your data is safely stored.</p>
            <button onClick={logout}
              className="px-5 py-2.5 rounded-xl border border-red-500/30 text-red-400 text-sm font-medium
                         hover:bg-red-500/10 hover:border-red-500/50 transition-all">
              Sign Out of TrendVision AI
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
