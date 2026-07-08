import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import { contentAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Wand2, Copy, Check, Hash, FileText, Lightbulb, TrendingUp } from 'lucide-react';

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="btn-ghost text-xs px-2 py-1">
      {copied ? <><Check className="w-3 h-3 text-emerald-400" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
    </button>
  );
}

export default function ContentGenerator() {
  const [niches, setNiches]   = useState([]);
  const [niche, setNiche]     = useState('');
  const [custom, setCustom]   = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);

  useEffect(() => {
    contentAPI.niches().then((r) => { setNiches(r.data.niches || []); setNiche(r.data.niches?.[0] || ''); })
      .catch(() => {});
  }, []);

  const generate = async () => {
    const target = custom.trim() || niche;
    if (!target) return toast.error('Please select or enter a niche');
    setLoading(true);
    setResult(null);
    try {
      const { data } = await contentAPI.generate(target);
      setResult(data);
      toast.success('Content generated! ✍️');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h1 className="page-title">✍️ AI Content Generator</h1>
          <p className="page-subtitle">Select a niche to generate SEO-optimized video ideas, titles, hashtags & outlines</p>
        </div>

        {/* Config */}
        <div className="glass p-6 animate-slide-up">
          <h2 className="text-sm font-semibold text-white mb-4">Select Your Niche</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {niches.map((n) => (
              <button key={n} onClick={() => { setNiche(n); setCustom(''); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border
                  ${niche === n && !custom
                    ? 'bg-brand-700 border-brand-500 text-white'
                    : 'border-white/10 text-slate-400 hover:border-brand-600/50 hover:text-white'}`}>
                {n}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <input type="text" placeholder="Or type a custom niche…" value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && generate()}
              className="input-dark flex-1" />
            <button onClick={generate} disabled={loading}
              className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed">
              {loading
                ? <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                : <><Wand2 className="w-5 h-5" /> Generate</>}
            </button>
          </div>
        </div>

        {loading && (
          <div className="glass p-12 flex items-center justify-center animate-fade-in">
            <LoadingSpinner size="lg" text="AI is crafting your content strategy…" />
          </div>
        )}

        {result && (
          <div className="space-y-6 animate-slide-up">
            {/* Video Ideas */}
            <div className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-amber-400" />
                <h3 className="font-semibold text-white">Video Ideas for <span className="text-brand-300">{result.niche}</span></h3>
              </div>
              <div className="space-y-3">
                {result.ideas?.map((idea, i) => (
                  <div key={i} className="glass-light p-4 flex items-start gap-4 group hover:border-brand-600/30 transition-all">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white leading-snug">{idea.title}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="badge-purple">{idea.type}</span>
                        <span className="badge-green text-xs">{idea.estimatedViews} est.</span>
                        <span className="badge-amber">{idea.difficulty}</span>
                        <span className="text-xs text-slate-500">{idea.timeToCreate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-auto">
                      <TrendingUp className="w-4 h-4 text-brand-400" />
                      <span className="text-xs font-bold text-white">{idea.trendAlignment}%</span>
                      <CopyBtn text={idea.title} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="glass p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  <h3 className="font-semibold text-white">Sample Video Description</h3>
                </div>
                <CopyBtn text={result.description} />
              </div>
              <pre className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed font-sans">
                {result.description}
              </pre>
            </div>

            {/* Hashtags */}
            <div className="glass p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Hash className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-semibold text-white">Recommended Hashtags</h3>
                </div>
                <CopyBtn text={result.hashtags?.join(' ')} />
              </div>
              <div className="flex flex-wrap gap-2">
                {result.hashtags?.map((h) => (
                  <span key={h} className="badge-green text-sm px-3 py-1 cursor-pointer hover:bg-emerald-800/40 transition-colors"
                    onClick={() => { navigator.clipboard.writeText(h); toast.success(`Copied ${h}`); }}>
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
