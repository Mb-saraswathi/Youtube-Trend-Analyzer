import { Eye, ThumbsUp, MessageSquare, TrendingUp, ExternalLink, Play } from 'lucide-react';

function formatNum(n) {
  if (!n) return '0';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
  return n?.toString() ?? '0';
}

export default function VideoCard({ video, index = 0 }) {
  const href = video.url || `https://www.youtube.com/watch?v=${video.id}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="glass p-4 flex gap-4 group hover:border-brand-600/40 transition-all duration-300 animate-slide-up block"
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'both' }}
    >
      {/* Thumbnail */}
      <div className="relative flex-shrink-0 w-36 h-20 rounded-xl overflow-hidden bg-dark-600">
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-900 to-dark-400">
            <Play className="w-8 h-8 text-brand-400 opacity-50" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {video.duration && (
          <div className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-mono">
            {video.duration}
          </div>
        )}
        {video.trendScore && (
          <div className="absolute top-1.5 left-1.5 badge-purple">
            <TrendingUp className="w-3 h-3" />
            {video.trendScore}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2 group-hover:text-brand-300 transition-colors">
            {video.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1">{video.channel}</p>
        </div>

        <div className="flex items-center gap-4 mt-2">
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <Eye className="w-3.5 h-3.5 text-blue-400" /> {formatNum(video.views)}
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <ThumbsUp className="w-3.5 h-3.5 text-emerald-400" /> {formatNum(video.likes)}
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <MessageSquare className="w-3.5 h-3.5 text-purple-400" /> {formatNum(video.comments)}
          </span>

          {video.engagementScore && (
            <div className="flex items-center gap-2 ml-auto">
              <div className="w-20 h-1.5 rounded-full bg-dark-400 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${video.engagementScore}%`,
                    background: 'linear-gradient(90deg,#7c3aed,#2563eb)',
                  }}
                />
              </div>
              <span className="text-xs font-semibold text-brand-400">{video.engagementScore}</span>
            </div>
          )}

          {video.growthRate && (
            <span className="text-xs font-semibold text-emerald-400 ml-1">{video.growthRate}</span>
          )}
        </div>
      </div>
    </a>
  );
}
