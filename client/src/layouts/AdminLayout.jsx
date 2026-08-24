import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  HiViewGrid, 
  HiOutlineChartBar,
  HiUser, 
  HiFolder, 
  HiCode, 
  HiAcademicCap, 
  HiBadgeCheck, 
  HiMail, 
  HiCog, 
  HiLogout, 
  HiExternalLink, 
  HiMenuAlt2, 
  HiX,
  HiFire
} from 'react-icons/hi';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      toast.info('Logged out of Admin Portal successfully');
      navigate('/admin/login', { replace: true });
    } catch (err) {
      toast.error('Logout error occurred');
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <HiViewGrid className="w-5 h-5" /> },
    { name: 'Analytics', path: '/admin/analytics', icon: <HiOutlineChartBar className="w-5 h-5" /> },
    { name: 'Profile', path: '/admin/profile', icon: <HiUser className="w-5 h-5" /> },
    { name: 'Projects', path: '/admin/projects', icon: <HiFolder className="w-5 h-5" /> },
    { name: 'Skills', path: '/admin/skills', icon: <HiCode className="w-5 h-5" /> },
    { name: 'Competitive Coding', path: '/admin/competitive', icon: <HiFire className="w-5 h-5" /> },
    { name: 'Education', path: '/admin/education', icon: <HiAcademicCap className="w-5 h-5" /> },
    { name: 'Experience', path: '/admin/experience', icon: <HiFolder className="w-5 h-5" /> },
    { name: 'Certifications & Achievements', path: '/admin/achievements', icon: <HiBadgeCheck className="w-5 h-5" /> },
    { name: 'Messages', path: '/admin/messages', icon: <HiMail className="w-5 h-5" /> },
    { name: 'Settings', path: '/admin/settings', icon: <HiCog className="w-5 h-5" /> },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="h-16 px-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-mono font-bold text-xs text-white">
              KA
            </div>
            <div>
              <span className="font-bold text-sm text-slate-100">Admin Portal</span>
              <span className="block text-[10px] text-blue-400 font-mono">Portfolio Control</span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <HiX className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar User Card & Logout */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
              {user?.name ? user.name[0] : 'K'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.name || 'Kush Agarwal'}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.email || 'Admin'}</p>
            </div>
          </div>

          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
          >
            <span className="flex items-center gap-2">
              <HiExternalLink className="w-4 h-4" />
              <span>View Live Site</span>
            </span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <HiLogout className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Administrative Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Open Sidebar"
          >
            <HiMenuAlt2 className="w-6 h-6" />
          </button>

          <div className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
            <span>Admin Session Active ({user?.email})</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-300">
              {user?.name}
            </span>
          </div>
        </header>

        {/* Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-950">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
