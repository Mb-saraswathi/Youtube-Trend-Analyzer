import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import AgentStep from '../components/AgentStep';
import { agentAPI, reportsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Zap, Play, FileText, TrendingUp, Target, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';

const AGENTS = [
  { step: 1, name: 'Data Collection Agent',    desc: 'Collecting YouTube videos, channels, and engagement metrics' },
  { step: 2, name: 'Trend Analysis Agent',     desc: 'Identifying rising topics, viral factors, and audience patterns' },
  { step: 3, name: 'Content Strategy Agent',   desc: 'Generating content ideas, titles, and posting strategies' },
  { step: 4, name: 'Report Agent',             desc: 'Synthesizing all findings into a comprehensive AI report' },
];

const CATEGORIES = ['Technology', 'Finance', 'Education', 'Entertainment', 'Gaming', 'Lifestyle', 'Business', 'How-to'];
const RANGES     = ['Last 7 days', 'Last 30 days', 'Last 90 days', 'Last 6 months'];

export default function TrendAgent() {
  const [category, setCategory]     = useState('Technology');
  const [dateRange, setDateRange]   = useState('Last 30 days');
  const [loading, setLoading]       = useState(false);
  const [agentStatus, setStatus]    = useState({});
  const [results, setResults]       = useState(null);
  const [report, setReport]       = useState(null);
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);
  const [expandReport, setExpand]   = useState(false);

  const runAgent = async () => {
    setLoading(true);
    setResults(null);
    setReport(null);
    setSaved(false);
    setStatus({});

    // Simulate progressive status updates
    const delays = [0, 1400, 3000, 4800];
    AGENTS.forEach((a, i) => {
      setTimeout(() => {
        setStatus((prev) => ({ ...prev, [a.step]: 'running' }));
      }, delays[i]);
    });

    try {
      const { data } = await agentAPI.runTrendAgent({ category, dateRange });

      // Mark completed based on pipeline results
      const newStatus = {};
      data.pipeline.forEach((_, i) => { newStatus[i + 1] = 'completed'; });
      setStatus(newStatus);
      setResults(data);
      setReport(data.report);
      toast.success(`AI Report generated! ID: ${data.report.reportId}`);
    } catch (err) {
      setStatus((prev) => {
        const updated = { ...prev };
        Object.keys(updated).forEach((k) => { if (updated[k] === 'running') updated[k] = 'failed'; });
        return updated;
      });
      toast.error(err.response?.data?.error || 'Agent pipeline failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!report) return;
    setSaving(true);
    try {
      await reportsAPI.saveReport('trend', `Trend Report: ${category}`, report);
      toast.success('Report saved to History!');
      setSaved(true);
    } catch (err) {
      toast.error('Failed to save report');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h1 className="page-title">🤖 AI Trend Research Agent</h1>
          <p className="page-subtitle">Multi-agent pipeline that collects, analyzes, and reports YouTube trend intelligence</p>
        </div>

        {/* Config */}
        <div className="glass p-6 animate-slide-up">
          <h2 className="text-sm font-semibold text-white mb-4">Configure Research Parameters</h2>
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs text-slate-500 mb-1.5 uppercase tracking-wide font-medium">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-dark">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1.5 uppercase tracking-wide font-medium">Date Range</label>
              <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="input-dark">
                {RANGES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <button onClick={runAgent} disabled={loading}
            className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed">
            {loading
              ? <><div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />Pipeline Running…</>
              : <><Play className="w-4 h-4" /> Launch AI Agent Pipeline</>}
          </button>
        </div>

        {/* Agent Steps */}
        {(loading || results) && (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-2">
              <Zap className="w-4 h-4 text-brand-400" /> Agent Pipeline Status
            </h2>
            {AGENTS.map((a, i) => (
              <AgentStep
                key={a.step}
                step={a.step}
                name={a.name}
                description={a.desc}
                status={agentStatus[a.step] || 'pending'}
                result={results?.pipeline?.[i]}
                index={i}
              />
            ))}
          </div>
        )}

        {/* Report */}
        {results && (
          <div className="space-y-6 animate-slide-up">
            {/* Metrics */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: 'Opportunity Score', value: `${results.report.metrics.overallOpportunityScore}/100`, color: '#7c3aed', icon: TrendingUp },
                { label: 'Analysis Confidence', value: results.report.metrics.confidenceLevel, color: '#059669', icon: Target },
                { label: 'Projected Growth (90d)', value: results.report.metrics.projectedGrowth90Days, color: '#2563eb', icon: Zap },
              ].map((m) => (
                <div key={m.label} className="glass p-5 text-center">
                  <m.icon className="w-6 h-6 mx-auto mb-2" style={{ color: m.color }} />
                  <div className="text-2xl font-black text-white">{m.value}</div>
                  <div className="text-xs text-slate-500 mt-1">{m.label}</div>
                </div>
              ))}
            </div>

            {/* Executive Summary */}
            <div className="glass p-8 border border-brand-600/30">
                <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                    <div>
                      <h2 className="text-xl font-bold text-white">Final Trend Report</h2>
                      <p className="text-sm text-slate-400">Generated by multi-agent consensus</p>
                    </div>
                  </div>
                  <button
                    onClick={handleSaveReport}
                    disabled={saving || saved}
                    className="btn-primary py-2 px-6 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save Report'}
                  </button>
                </div>
                <div className="prose prose-invert max-w-none">
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {results.report.executiveSummary}
                  </p>
                </div>
            </div>

            {/* Action Plan */}
            <div className="glass p-6">
              <h3 className="font-semibold text-white mb-4">📅 4-Week Action Plan</h3>
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {results.report.actionPlan?.map((week) => (
                  <div key={week.week} className="glass-light p-4">
                    <div className="text-xs font-bold text-brand-400 mb-2">Week {week.week}</div>
                    <ul className="space-y-1">
                      {week.actions.map((a) => (
                        <li key={a} className="text-xs text-slate-400 flex gap-1.5">
                          <span className="text-emerald-400">•</span>{a}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Content Ideas */}
            <div className="glass p-6">
              <h3 className="font-semibold text-white mb-4">💡 Top Content Ideas</h3>
              <div className="space-y-3">
                {results.report.fullReport?.contentStrategy?.contentIdeas?.slice(0, 5).map((idea) => (
                  <div key={idea.rank} className="glass-light p-4 flex items-center gap-4">
                    <span className="text-2xl font-black text-brand-600">#{idea.rank}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{idea.title}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="badge-blue">{idea.type}</span>
                        <span className="badge-green">{idea.estimatedViews} views est.</span>
                        <span className="badge-amber">{idea.difficulty}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
