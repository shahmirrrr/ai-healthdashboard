import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-pink-600/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center z-10 glass-card p-12 border-purple-500/30 max-w-lg w-full"
      >
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 rounded-full bg-dark-800 flex items-center justify-center border-4 border-purple-500/30 shadow-glow">
            <AlertTriangle className="w-12 h-12 text-pink-500" />
          </div>
        </div>
        
        <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-white mb-4">Page Not Found</h2>
        <p className="text-gray-400 mb-8 leading-relaxed">
          The health page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>

        <Link to="/dashboard" className="btn-primary inline-flex items-center gap-2 px-8 py-3 rounded-full text-lg shadow-glow">
          <Home size={20} />
          Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
