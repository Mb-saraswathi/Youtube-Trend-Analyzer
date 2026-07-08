import { useEffect, useState } from 'react';
import { reportsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Clock, Video, Zap, Search, ChevronRight, Play } from 'lucide-react';
import Sidebar from '../components/Sidebar';

export default function History() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await reportsAPI.getHistory();
      setReports(data.reports || []);
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const openReport = (report) => {
    setSelectedReport(report);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <header>
          <h1 className="page-title">
            Saved Reports
          </h1>
          <p className="page-subtitle mt-2">View your past AI analyses and trend research.</p>
        </header>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : reports.length === 0 ? (
          <div className="glass p-12 text-center rounded-xl">
            <Clock className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-white">No history yet</h3>
            <p className="text-slate-400 mt-2">Your saved reports will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report) => (
              <div
                key={report._id}
                onClick={() => openReport(report)}
                className="glass p-6 rounded-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-600 to-brand-400 opacity-50" />
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${report.type === 'video' ? 'bg-red-500/10 text-red-400' : 'bg-brand-500/10 text-brand-400'}`}>
                    {report.type === 'video' ? <Play className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                  </div>
                  <span className="text-xs text-slate-500 font-medium bg-dark-400 px-2 py-1 rounded-md">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                </div>
                
                <h3 className="font-semibold text-white line-clamp-2 mb-2 group-hover:text-brand-300 transition-colors">
                  {report.title}
                </h3>
                
                <div className="flex items-center text-sm text-slate-400 mt-4 font-medium">
                  <span>View Details</span>
                  <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-dark-600 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative animate-scale-in">
              <button
                onClick={() => setSelectedReport(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-dark-400 p-2 rounded-full"
              >
                ✕
              </button>
              <div className="p-8">
                <h2 className="text-2xl font-bold text-white mb-2">{selectedReport.title}</h2>
                <p className="text-slate-400 mb-8 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Analyzed on {new Date(selectedReport.createdAt).toLocaleString()}
                </p>

                <div className="space-y-8">
                  {selectedReport.type === 'video' && (
                    <>
                      <div className="glass p-6 rounded-xl">
                        <h4 className="text-sm font-semibold text-brand-400 uppercase tracking-wider mb-4">AI Summary</h4>
                        <p className="text-slate-300 leading-relaxed">{selectedReport.reportData.summary}</p>
                      </div>
                      <div className="glass p-6 rounded-xl">
                        <h4 className="text-sm font-semibold text-brand-400 uppercase tracking-wider mb-4">Recommendations</h4>
                        <p className="text-slate-300 leading-relaxed">{selectedReport.reportData.recommendation}</p>
                      </div>
                    </>
                  )}
                  {selectedReport.type === 'trend' && (
                    <div className="glass p-6 rounded-xl">
                      <h4 className="text-sm font-semibold text-brand-400 uppercase tracking-wider mb-4">Executive Summary</h4>
                      <p className="text-slate-300 leading-relaxed whitespace-pre-line">{selectedReport.reportData.fullReport?.summary || selectedReport.reportData.summary}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
