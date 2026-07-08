import { useState, useRef, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { assistantAPI } from '../services/api';
import ReactMarkdown from 'react-markdown';

export default function Assistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I am TrendVision AI. How can I help you with your YouTube strategy today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const res = await assistantAPI.chat(userMessage, messages);
      if (res.data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error connecting to the AI. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col h-full bg-dark-900 relative">
        {/* Header */}
        <header className="p-6 border-b border-white/5 bg-dark-800/50 backdrop-blur-md">
          <h1 className="page-title">TrendVision Assistant</h1>
          <p className="page-subtitle">Your personal AI co-pilot for YouTube growth</p>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-4 max-w-4xl mx-auto ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-brand-600' : 'bg-slate-700'}`}>
                {m.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-emerald-400" />}
              </div>
              <div className={`p-4 rounded-2xl max-w-[80%] ${m.role === 'user' ? 'bg-brand-600/20 border border-brand-500/30 text-white rounded-tr-sm' : 'glass rounded-tl-sm'}`}>
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex gap-4 max-w-4xl mx-auto">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-slate-700">
                <Bot className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="p-4 rounded-2xl glass rounded-tl-sm flex items-center gap-2 text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-white/5 bg-dark-800/80 backdrop-blur-md">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Ask me anything about YouTube trends..."
              className="flex-1 bg-dark-800 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 resize-none max-h-32 min-h-[60px]"
              rows="1"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || loading}
              className="p-4 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors mb-1 shadow-[0_0_15px_rgba(124,58,237,0.3)]">
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
