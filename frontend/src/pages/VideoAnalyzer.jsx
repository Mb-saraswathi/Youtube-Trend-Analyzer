import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import { youtubeAPI, reportsAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Play, Search, Eye, ThumbsUp, MessageSquare, Tag, Brain,
  TrendingUp, AlertCircle, CheckCircle, Star, Sparkles,
} from 'lucide-react';

function StatPill({ icon: Icon, label, value, color }) {
  return (
    <div className="glass-light p-4 text-center">
      <Icon className="w-5 h-5 mx-auto mb-1" style={{ color }} />
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

function formatNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n?.toString() ?? '0';
}

export default function VideoAnalyzer() {
  const [url, setUrl]         = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [step, setStep]       = useState(0);
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);

  const steps = [
    'Fetching video metadata…',
    'Analyzing engagement patterns…',
    'Running sentiment analysis…',
    'Extracting keywords…',
    'Generating AI insights…',
  ];

  const analyze = async () => {
    if (!url.trim()) return toast.error('Please enter a YouTube URL');
    setLoading(true);
    setResult(null);
    setStep(0);
    setSaved(false);

    // Simulate step progress
    const interval = setInterval(() => {
      setStep((s) => (s < steps.length - 1 ? s + 1 : s));
    }, 900);

    try {
      const { data } = await youtubeAPI.analyzeVideo(url);
      clearInterval(interval);
      setResult(data);
      toast.success('Analysis complete! 🎉');
    } catch (err) {
      clearInterval(interval);
      toast.error(err.response?.data?.error || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await reportsAPI.saveReport('video', `Video Analysis: ${result.video.title}`, result.analysis);
      toast.success('Report saved to History!');
      setSaved(true);
    } catch (err) {
      toast.error('Failed to save report');
    } finally {
      setSaving(false);
    }
  };

  const sentimentColor = (s) => s > 60 ? '#10b981' : s > 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h1 className="page-title">🎬 Video Analyzer</h1>
          <p className="page-subtitle">Paste any YouTube URL to get a full AI-powered analysis</p>
        </div>

        {/* URL Input */}
        <div className="glass p-6 animate-slide-up">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Play className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && analyze()}
                placeholder="https://www.youtube.com/watch?v=..."
                className="input-dark pl-12 py-4 text-base"
              />
            </div>
            <button onClick={analyze} disabled={loading}
              className="btn-primary px-8 py-4 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                       : <><Search className="w-5 h-5" /> Analyze</>}
            </button>
          </div>

          {/* Sample URLs */}
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-xs text-slate-500">Try:</span>
            {[
              'https://youtube.com/watch?v=dQw4w9WgXcQ',
              'https://youtu.be/abc123def456',
            ].map((u) => (
              <button key={u} onClick={() => setUrl(u)}
                className="text-xs text-brand-400 hover:text-brand-300 underline underline-offset-2 transition-colors">
                {u.slice(0, 40)}…
              </button>
            ))}
          </div>
        </div>

        {/* Loading Steps */}
        {loading && (
          <div className="glass p-8 animate-fade-in">
            <div className="flex flex-col items-center gap-6">
              <LoadingSpinner size="lg" />
              <div className="space-y-2 w-full max-w-md">
                {steps.map((s, i) => (
                  <div key={s} className={`flex items-center gap-3 text-sm transition-all duration-500
                    ${i < step ? 'text-emerald-400' : i === step ? 'text-brand-400 font-medium' : 'text-slate-600'}`}>
                    {i < step ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> :
                     i === step ? <div className="w-4 h-4 rounded-full border-2 border-brand-400 border-t-transparent animate-spin flex-shrink-0" /> :
                     <div className="w-4 h-4 rounded-full border border-slate-700 flex-shrink-0" />}
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-slide-up">
            {/* Video Header */}
            <div className="glass p-6 flex gap-6">
              <img
                src={result.video.thumbnail || `https://picsum.photos/seed/${result.video.id}/320/180`}
                alt={result.video.title}
                className="w-48 h-28 object-cover rounded-xl flex-shrink-0"
                onError={(e) => { e.target.src = 'https://picsum.photos/seed/video/320/180'; }}
              />
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-white leading-snug">{result.video.title}</h2>
                <p className="text-sm text-slate-400 mt-1">by <span className="text-brand-300">{result.video.channel}</span></p>
                <p className="text-xs text-slate-500 mt-1">Published: {result.video.publishedAt}</p>
                <p className="text-sm text-slate-400 mt-3 line-clamp-2">{result.video.description}</p>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-4 gap-4">
              <StatPill icon={Eye}          label="Views"    value={formatNum(result.video.views)}    color="#60a5fa" />
              <StatPill icon={ThumbsUp}     label="Likes"    value={formatNum(result.video.likes)}    color="#34d399" />
              <StatPill icon={MessageSquare}label="Comments" value={formatNum(result.video.comments)} color="#a78bfa" />
              <StatPill icon={TrendingUp}   label="Score"    value={`${result.video.engagementScore}/100`} color="#fbbf24" />
            </div>

            {/* AI Analysis Grid */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Summary */}
              <div className="glass p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-5 h-5 text-brand-400" />
                  <h3 className="font-semibold text-white">AI Summary</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{result.analysis.summary}</p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="badge-purple">Grade: {result.analysis.contentGrade}</span>
                  <span className="badge-green">Score: {result.analysis.predictedEngagement}/100</span>
                </div>
              </div>

              {/* Key Points */}
              <div className="glass p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <h3 className="font-semibold text-white">Key Points</h3>
                </div>
                <ul className="space-y-2">
                  {result.analysis.keyPoints?.map((pt, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-300">
                      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sentiment */}
              <div className="glass p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <h3 className="font-semibold text-white">Comment Sentiment</h3>
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-2xl font-bold" style={{ color: sentimentColor(result.analysis.commentSentiment.positive) }}>
                    {result.analysis.commentSentiment.overall}
                  </span>
                </div>
                <div className="space-y-2">
                  {['positive', 'neutral', 'negative'].map((s) => (
                    <div key={s}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="capitalize text-slate-400">{s}</span>
                        <span className="font-semibold text-white">{result.analysis.commentSentiment[s]}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-dark-400 overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-1000"
                          style={{
                            width: `${result.analysis.commentSentiment[s]}%`,
                            background: s === 'positive' ? '#10b981' : s === 'neutral' ? '#6b7280' : '#ef4444',
                          }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Keywords + Viral Factors */}
              <div className="glass p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Tag className="w-5 h-5 text-blue-400" />
                  <h3 className="font-semibold text-white">Keywords & Viral Factors</h3>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {result.analysis.keywords?.map((k) => (
                    <span key={k} className="badge-blue"># {k}</span>
                  ))}
                </div>
                <div className="mt-3 space-y-1">
                  {result.analysis.viralFactors?.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-xs text-slate-400">
                      <TrendingUp className="w-3 h-3 text-brand-400" /> {f}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommendation & Save */}
            <div className="glass p-6 border border-brand-600/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-white mb-1">AI Recommendation</h3>
                  <p className="text-sm text-slate-300">{result.analysis.recommendation}</p>
                </div>
              </div>
              <button
                onClick={handleSaveReport}
                disabled={saving || saved}
                className="btn-primary py-2 px-6 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save Report'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
