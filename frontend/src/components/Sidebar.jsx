import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, TrendingUp, Search, Play, Wand2,
  BarChart3, Shield, User, LogOut, Zap, Menu, X, ChevronRight, History as HistoryIcon, MessageSquare
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard',        label: 'Dashboard',         icon: LayoutDashboard },
  { to: '/video-analyzer',   label: 'Video Analyzer',    icon: Play },
  { to: '/trend-agent',      label: 'AI Trend Agent',    icon: Zap },
  { to: '/trend-explorer',   label: 'Trend Explorer',    icon: Search },
  { to: '/content-generator',label: 'Content Generator', icon: Wand2 },
  { to: '/assistant',        label: 'AI Assistant',      icon: MessageSquare },
  { to: '/analytics',        label: 'Analytics',         icon: BarChart3 },
  { to: '/history',          label: 'Saved Reports',     icon: HistoryIcon },
  { to: '/admin',            label: 'Admin Panel',       icon: Shield },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <aside
      className={`flex flex-col h-screen sticky top-0 transition-all duration-300 z-50
        ${collapsed ? 'w-16' : 'w-60'}`}
      style={{ background: 'rgba(8,11,20,0.95)', borderRight: '1px solid rgba(255,255,255,0.06)' }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/5">
        {!collapsed && (
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-sm tracking-tight">TrendVision <span className="gradient-text">AI</span></span>
          </Link>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)}
          className="text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5 ml-auto">
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to}
              className={`nav-item ${active ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
              title={collapsed ? label : undefined}>
              <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-brand-400' : ''}`} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && active && <ChevronRight className="w-3 h-3 ml-auto text-brand-400" />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-white/5 space-y-1">
        <Link to="/profile"
          className={`nav-item ${collapsed ? 'justify-center px-2' : ''}`}
          title={collapsed ? 'Profile' : undefined}>
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.plan || 'free'} plan</p>
            </div>
          )}
        </Link>
        <button onClick={handleLogout}
          className={`nav-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10 ${collapsed ? 'justify-center px-2' : ''}`}
          title={collapsed ? 'Logout' : undefined}>
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
