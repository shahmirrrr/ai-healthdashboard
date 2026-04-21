import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Activity, Brain, BarChart3, Calendar,
  Pill, User, LogOut, Heart, X, Stethoscope
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'text-purple-400' },
  { path: '/logging', icon: Activity, label: 'Health Logs', color: 'text-blue-400' },
  { path: '/insights', icon: Brain, label: 'AI Insights', color: 'text-pink-400' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics', color: 'text-cyan-400' },
  { path: '/appointments', icon: Calendar, label: 'Appointments', color: 'text-green-400' },
  { path: '/medications', icon: Pill, label: 'Medications', color: 'text-orange-400' },
  { path: '/profile', icon: User, label: 'Profile', color: 'text-yellow-400' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-glow">
            <Heart className="w-5 h-5 text-white" fill="white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-white text-base leading-tight">HealthAI</h1>
            <p className="text-xs text-purple-400">Dashboard</p>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white p-1">
          <X size={18} />
        </button>
      </div>

      {/* User Info */}
      <div className="px-4 py-4">
        <div className="glass-card p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name || 'User'}</p>
            <p className="text-gray-400 text-xs truncate">{user?.email || ''}</p>
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 px-2 font-semibold">Main Menu</p>
        {navItems.map(({ path, icon: Icon, label, color }) => (
          <NavLink
            key={path}
            to={path}
            onClick={onClose}
            className={({ isActive }) =>
              isActive
                ? 'nav-item-active flex items-center gap-3 px-4 py-3 rounded-xl text-white bg-gradient-to-r from-purple-600/30 to-indigo-600/30 border border-purple-500/30'
                : 'nav-item flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-200'
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-purple-400' : color}`} />
                <span className="font-medium text-sm">{label}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* AI Tag */}
      <div className="px-4 py-3">
        <div className="glass-card p-3 flex items-center gap-2 border border-purple-500/20">
          <Stethoscope className="w-4 h-4 text-purple-400 flex-shrink-0" />
          <div>
            <p className="text-xs text-white font-medium">AI Health Agent</p>
            <p className="text-xs text-green-400">● Online & Ready</p>
          </div>
        </div>
      </div>

      {/* Logout */}
      <div className="px-4 pb-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex w-64 flex-shrink-0 bg-dark-800 border-r border-white/10 flex-col">
        {sidebarContent}
      </div>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-72 z-30 bg-dark-800 border-r border-white/10 flex flex-col lg:hidden"
          >
            {sidebarContent}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
