import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Code2, Menu, X, LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PortalLayout({ title, navItems, accent = 'blue' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const activeBg = accent === 'violet' ? 'bg-[#7C3AED] text-white' : 'bg-[#2563EB] text-white';

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#14213D] text-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
        <Link to="/" className="flex items-center gap-2.5 text-white">
          <div className="h-8 w-8 rounded-lg bg-[#2563EB] flex items-center justify-center">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <span className="text-sm font-bold block leading-none">TechX ProjectHub</span>
            <span className="text-[10px] text-slate-400">{title}</span>
          </div>
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  isActive ? activeBg : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" />}
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-1">
        <Link
          to="/projects"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" /> Marketplace Storefront
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-950/40"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{SidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{SidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-[#14213D]">{title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-[#0F172A]">{user?.fullName}</p>
              <p className="text-[11px] text-[#64748B]">{user?.roles?.join(', ') || user?.roleType}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center text-xs font-bold">
              {user?.fullName?.slice(0, 2).toUpperCase() || 'TX'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
