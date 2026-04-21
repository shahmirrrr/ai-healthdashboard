import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Activity, Brain, Shield, ArrowRight, Zap, Sparkles } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-dark-900 overflow-hidden relative">
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-600/30 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/30 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-glow">
            <Heart className="w-6 h-6 text-white" fill="white" />
          </div>
          <span className="font-display font-bold text-xl text-white">HealthAI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-gray-300 hover:text-white font-medium transition-colors hidden sm:block">
            Log in
          </Link>
          <Link to="/signup" className="btn-primary flex items-center gap-2">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-purple-500/30 mb-8 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium text-gray-300">Powered by LLaMA 3.3 AI</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-white mb-8 leading-tight">
            Your Personal <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400">
              AI Health Assistant
            </span>
          </h1>
          
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Track your vitals, analyze your symptoms, and get personalized health insights powered by advanced artificial intelligence. All in one beautiful dashboard.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="btn-primary text-lg px-8 py-4 w-full sm:w-auto shadow-glow">
              Start Your Journey
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-4 w-full sm:w-auto">
              View Demo
            </Link>
          </div>
        </motion.div>

        {/* Floating elements animation */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 relative max-w-5xl mx-auto">
          {[
            { icon: Activity, title: 'Smart Tracking', desc: 'Log everything from sleep to symptoms instantly.', color: 'from-blue-500 to-cyan-500', delay: 0.2 },
            { icon: Brain, title: 'AI Insights', desc: 'Get intelligent health patterns and predictions.', color: 'from-purple-500 to-pink-500', delay: 0.4 },
            { icon: Shield, title: 'Secure Data', desc: 'Your health data is encrypted and private.', color: 'from-orange-500 to-yellow-500', delay: 0.6 }
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: feature.delay }}
              className="glass-card p-8 text-left hover:-translate-y-2 transition-transform duration-300 border-t border-white/20 h-full hover:border-purple-500/50 hover:shadow-glow-purple group"
            >
              <div className={`w-14 h-14 rounded-2xl mb-6 bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-purple-300 transition-colors">{feature.title}</h3>
              <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
