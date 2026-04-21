import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, Sparkles, Activity, AlertCircle, Loader, ArrowRight } from 'lucide-react';
import { aiAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function AIInsights() {
  const [messages, setMessages] = useState([
    { role: 'system', content: 'Hello! I am HealthAI, your personal health assistant. I can analyze your logs, provide insights, and answer your health questions. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState([]);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchInsights();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchInsights = async () => {
    try {
      const res = await aiAPI.getInsights();
      setInsights(res.data.insights || []);
    } catch (error) {
      toast.error('Failed to load AI insights');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const res = await aiAPI.chat({ message: userMessage, conversationId });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
      setConversationId(res.data.conversationId);
    } catch (error) {
      toast.error('Failed to get response');
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority?.toLowerCase()) {
      case 'high': return 'badge-high';
      case 'medium': return 'badge-medium';
      case 'low': return 'badge-low';
      default: return 'badge-low';
    }
  };

  const formatMessage = (content) => {
    // Simple formatter for bold text and bullet points
    return content.split('\n').map((line, i) => {
      if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
        return <li key={i} className="ml-4 mb-1">{line.substring(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>;
      }
      return <p key={i} className="mb-2" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />;
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* AI Chat Area */}
      <div className="lg:col-span-2 flex flex-col glass-card overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-dark-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg">HealthAI Assistant</h2>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> Online
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role !== 'user' && (
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-purple-400" />
                </div>
              )}
              <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                <div className="text-sm leading-relaxed">
                  {formatMessage(msg.content)}
                </div>
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center mr-2">
                <Bot className="w-4 h-4 text-purple-400" />
              </div>
              <div className="chat-bubble-ai flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-dark-800/80 border-t border-white/10">
          <form onSubmit={handleSendMessage} className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your health, symptoms, or diet..."
              className="w-full bg-dark-900 border border-white/10 rounded-full pl-6 pr-12 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-2 top-2 w-10 h-10 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full flex items-center justify-center text-white hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Send size={18} className="ml-1" />
            </button>
          </form>
        </div>
      </div>

      {/* AI Insights Panel */}
      <div className="flex flex-col gap-4 overflow-y-auto pr-2">
        <div className="glass-card p-5 sticky top-0 z-10 border-b border-white/10">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="text-pink-400" size={20} />
            Data-Driven Insights
          </h3>
          <p className="text-xs text-gray-400 mt-1">Generated from your recent logs</p>
        </div>

        {insightsLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="glass-card p-5 h-32 skeleton" />
          ))
        ) : insights.length > 0 ? (
          insights.map((insight, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-5 border border-white/5 hover:border-purple-500/30 transition-colors group"
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-white text-sm group-hover:text-purple-300 transition-colors">{insight.title}</h4>
                <span className={getPriorityColor(insight.priority)}>{insight.priority}</span>
              </div>
              <p className="text-sm text-gray-400 mb-4 leading-relaxed">{insight.description}</p>
              
              {insight.action && (
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-3 flex items-start gap-2">
                  <Activity size={16} className="text-purple-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-purple-200 font-medium">{insight.action}</p>
                </div>
              )}
            </motion.div>
          ))
        ) : (
          <div className="glass-card p-8 text-center flex flex-col items-center">
            <AlertCircle className="w-12 h-12 text-gray-500 mb-3" />
            <p className="text-gray-400 text-sm">Not enough data to generate insights yet. Start logging your health activities!</p>
          </div>
        )}
      </div>
    </div>
  );
}
