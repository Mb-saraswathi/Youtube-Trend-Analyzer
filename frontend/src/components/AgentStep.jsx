import { CheckCircle2, Clock, Loader2, Circle } from 'lucide-react';

const statusConfig = {
  completed: { icon: CheckCircle2, color: 'text-emerald-400', dot: 'glow-dot-green',  bg: 'bg-emerald-500/10 border-emerald-500/20' },
  running:   { icon: Loader2,      color: 'text-brand-400',   dot: 'glow-dot-purple', bg: 'bg-brand-500/10 border-brand-500/20',   spin: true },
  pending:   { icon: Clock,        color: 'text-slate-500',   dot: '',                bg: 'bg-dark-500/50 border-white/5' },
  failed:    { icon: Circle,       color: 'text-red-400',     dot: 'glow-dot',        bg: 'bg-red-500/10 border-red-500/20' },
};

export default function AgentStep({ step, name, description, status = 'pending', result, index }) {
  const cfg = statusConfig[status] || statusConfig.pending;
  const Icon = cfg.icon;

  return (
    <div className={`glass p-5 border transition-all duration-500 animate-slide-up ${cfg.bg}`}
      style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'both' }}>
      <div className="flex items-start gap-4">
        {/* Step number */}
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0
          ${status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
            status === 'running'   ? 'bg-brand-500/20 text-brand-400' :
            'bg-dark-400 text-slate-500'}`}>
          {step}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-white">{name}</h4>
            {cfg.dot && <span className={cfg.dot} />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>

          {/* Result summary */}
          {status === 'completed' && result && (
            <div className="mt-3 space-y-1">
              {Object.entries(result).slice(0, 3).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}:</span>
                  <span className="text-slate-200 font-medium truncate max-w-xs">
                    {typeof v === 'object' ? JSON.stringify(v).slice(0, 60) + '…' : String(v)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <Icon className={`w-5 h-5 flex-shrink-0 ${cfg.color} ${cfg.spin ? 'animate-spin' : ''}`} />
      </div>
    </div>
  );
}
