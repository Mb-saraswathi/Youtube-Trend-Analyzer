import { Link } from 'react-router-dom';
import { TrendingUp, Zap, BarChart3, Brain, Play, ArrowRight, Star, Check, ChevronDown } from 'lucide-react';

const features = [
  { icon: Brain,     title: 'AI Trend Analysis',      desc: 'GPT-powered agents scan millions of videos to surface what\'s rising before it goes viral.',          color: '#7c3aed' },
  { icon: Play,   title: 'Video Deep Analyzer',     desc: 'Paste any URL and get sentiment analysis, keyword extraction, and engagement predictions instantly.',  color: '#2563eb' },
  { icon: Zap,       title: 'AI Content Generator',    desc: 'Generate SEO-optimized titles, descriptions, hashtags, and full content outlines in seconds.',         color: '#059669' },
  { icon: BarChart3, title: 'Advanced Analytics',      desc: 'Interactive charts for views growth, category distribution, keyword heatmaps, and sentiment trends.', color: '#d97706' },
];

const steps = [
  { num: '01', title: 'Connect & Collect',  desc: 'AI agents collect real-time YouTube data across trending categories and channels.' },
  { num: '02', title: 'Analyze & Identify', desc: 'Trend Analysis Agent identifies viral factors, rising topics, and audience patterns.' },
  { num: '03', title: 'Strategize & Create',desc: 'Content Strategy Agent generates data-backed ideas, titles, and posting schedules.' },
  { num: '04', title: 'Report & Execute',   desc: 'Get a comprehensive AI report with actionable next steps and projected outcomes.' },
];

const stats = [
  { label: 'Videos Analyzed',   value: '284K+' },
  { label: 'Trends Detected',   value: '12K+'  },
  { label: 'Creators Served',   value: '1.8K+' },
  { label: 'AI Reports Generated', value: '9.2K+' },
];

export default function Landing() {
  return (
    <div className="min-h-screen" style={{ background: '#080b14' }}>

      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5"
        style={{ background: 'rgba(8,11,20,0.9)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">TrendVision <span className="gradient-text">AI</span></span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
            <a href="#stats" className="hover:text-white transition-colors">Stats</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">Login</Link>
            <Link to="/register" className="btn-primary text-sm px-4 py-2">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Background glows */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, #7c3aed 0%, #2563eb 50%, transparent 70%)' }} />
        <div className="absolute top-40 right-10 w-64 h-64 rounded-full opacity-10 blur-3xl"
          style={{ background: '#7c3aed' }} />

        <div className="max-w-4xl mx-auto text-center relative">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-700/50 bg-brand-900/30 text-brand-300 text-xs font-semibold mb-8 animate-fade-in">
            <Zap className="w-3.5 h-3.5" />
            Powered by AI Agents + LLM Intelligence
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight animate-slide-up">
            Analyze YouTube Trends
            <br />
            <span className="gradient-text">with AI</span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed animate-slide-up delay-200">
            Discover trending topics, analyze audience behavior, and generate content strategies
            using multi-agent AI workflows — before your competition even notices.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 animate-slide-up delay-300">
            <Link to="/register" className="btn-primary px-8 py-4 text-base">
              Start Analyzing Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="btn-secondary px-8 py-4 text-base">
              View Dashboard
            </Link>
          </div>

          {/* Mini stats */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-12 animate-fade-in delay-500">
            {['No credit card required', 'Mock data included', 'Full AI pipeline'].map((t) => (
              <span key={t} className="flex items-center gap-1.5 text-sm text-slate-400">
                <Check className="w-4 h-4 text-emerald-400" /> {t}
              </span>
            ))}
          </div>
        </div>

        {/* Hero dashboard preview */}
        <div className="max-w-5xl mx-auto mt-16 animate-slide-up delay-400">
          <div className="glass p-6 relative overflow-hidden"
            style={{ border: '1px solid rgba(124,58,237,0.2)', boxShadow: '0 0 80px rgba(124,58,237,0.15)' }}>
            <div className="absolute inset-0 opacity-5"
              style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
            <div className="grid grid-cols-4 gap-4 mb-6">
              {stats.map((s, i) => (
                <div key={s.label} className="glass-light p-4 text-center animate-slide-up"
                  style={{ animationDelay: `${600 + i * 100}ms`, animationFillMode: 'both' }}>
                  <div className="text-2xl font-black gradient-text">{s.value}</div>
                  <div className="text-xs text-slate-500 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'AI Tools for Creators', score: 98, color: '#7c3aed' },
                { label: 'Shorts Monetization',   score: 95, color: '#2563eb' },
                { label: 'Faceless Channels',     score: 93, color: '#059669' },
              ].map((item, i) => (
                <div key={item.label} className="glass-light p-4 animate-slide-up"
                  style={{ animationDelay: `${800 + i * 100}ms`, animationFillMode: 'both' }}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-slate-400">{item.label}</span>
                    <span className="text-xs font-bold text-white">{item.score}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-dark-400 overflow-hidden">
                    <div className="h-full rounded-full animate-shimmer"
                      style={{ width: `${item.score}%`, background: `linear-gradient(90deg, ${item.color}, #60a5fa)` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <a href="#features" className="text-slate-600 hover:text-slate-400 transition-colors animate-bounce">
            <ChevronDown className="w-6 h-6" />
          </a>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="badge-purple mb-4 inline-flex">Core Features</div>
            <h2 className="text-4xl font-black text-white">Everything You Need to</h2>
            <h2 className="text-4xl font-black gradient-text">Dominate YouTube Trends</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <div key={f.title}
                className="glass p-8 group hover:border-brand-600/30 transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `${f.color}20`, border: `1px solid ${f.color}40` }}>
                  <f.icon className="w-6 h-6" style={{ color: f.color }} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section id="how-it-works" className="py-24 px-6"
        style={{ background: 'linear-gradient(180deg, transparent, rgba(124,58,237,0.04), transparent)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="badge-blue mb-4 inline-flex">AI Agent Pipeline</div>
            <h2 className="text-4xl font-black text-white">How the AI Works</h2>
            <p className="text-slate-400 mt-3 max-w-xl mx-auto">
              Four specialized AI agents collaborate in sequence to deliver comprehensive trend intelligence.
            </p>
          </div>
          <div className="relative">
            {/* Connector line */}
            <div className="hidden md:block absolute left-8 top-10 bottom-10 w-px"
              style={{ background: 'linear-gradient(180deg, #7c3aed, #2563eb, #059669, #d97706)' }} />
            <div className="space-y-6">
              {steps.map((step, i) => (
                <div key={step.num}
                  className="flex gap-6 items-start animate-slide-up"
                  style={{ animationDelay: `${i * 150}ms`, animationFillMode: 'both' }}>
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 font-black text-xl text-white z-10"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 0 20px rgba(124,58,237,0.4)' }}>
                    {step.num}
                  </div>
                  <div className="glass p-5 flex-1">
                    <h3 className="font-bold text-white mb-1">{step.title}</h3>
                    <p className="text-sm text-slate-400">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Banner ── */}
      <section id="stats" className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="glass p-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
            style={{ border: '1px solid rgba(124,58,237,0.2)' }}>
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-4xl font-black gradient-text">{s.value}</div>
                <div className="text-sm text-slate-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass p-12 relative overflow-hidden"
            style={{ border: '1px solid rgba(124,58,237,0.25)', boxShadow: '0 0 60px rgba(124,58,237,0.1)' }}>
            <div className="absolute inset-0 opacity-30"
              style={{ background: 'radial-gradient(ellipse at center, rgba(124,58,237,0.2) 0%, transparent 70%)' }} />
            <h2 className="text-4xl font-black text-white relative">
              Ready to Outsmart the<br /><span className="gradient-text">YouTube Algorithm?</span>
            </h2>
            <p className="text-slate-400 mt-4 max-w-lg mx-auto relative">
              Join 1,800+ creators using TrendVision AI to discover trends before they peak and grow faster.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8 relative">
              <Link to="/register" className="btn-primary px-10 py-4 text-base">
                Get Started Free <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="btn-secondary px-10 py-4 text-base">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
            <TrendingUp className="w-3 h-3 text-white" />
          </div>
          <span className="text-sm font-bold text-white">TrendVision <span className="gradient-text">AI</span></span>
        </div>
        <p className="text-xs text-slate-600">© 2024 TrendVision AI. Built with React, Node.js &amp; AI Agents.</p>
      </footer>
    </div>
  );
}
