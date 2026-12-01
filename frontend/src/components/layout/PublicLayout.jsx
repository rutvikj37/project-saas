import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Code2, Menu, X, User, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/primitives';
import { useAuth } from '../../context/AuthContext';

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Explore Projects', to: '/projects' },
    { label: 'Categories', to: '/categories' },
    { label: 'Programming Languages', to: '/languages/python' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const portalPath = user?.roleType === 'ADMIN' ? '/admin' : '/student';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-[#14213D] text-white flex items-center justify-center shadow-sm">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-[#14213D] block leading-none">
                TechX ProjectHub
              </span>
              <span className="text-[10px] font-medium text-[#64748B]">by TechXSolutions Academy</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-5">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive && !item.to.includes('#') ? 'text-[#2563EB] font-semibold' : 'text-[#475569] hover:text-[#14213D]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            {user ? (
              <>
                <Link to={portalPath}>
                  <Button variant="outline" size="sm">
                    <LayoutDashboard className="h-4 w-4 text-[#2563EB]" />
                    {user.roleType === 'ADMIN' ? 'Admin Portal' : 'Student Portal'}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button variant="outline" size="sm">Register</Button>
                </Link>
                <Link to="/projects">
                  <Button variant="primary" size="sm">Explore Projects</Button>
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#F1F5F9]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-2">
              {user ? (
                <>
                  <Link to={portalPath} onClick={() => setMobileOpen(false)} className="flex-1">
                    <Button variant="navy" className="w-full" size="sm">
                      <User className="h-4 w-4" /> Portal
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                    <Button variant="outline" className="w-full" size="sm">Login</Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                    <Button variant="primary" className="w-full" size="sm">Register</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#14213D] text-slate-300 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 text-white mb-3">
              <div className="h-8 w-8 rounded-lg bg-[#2563EB] flex items-center justify-center">
                <Code2 className="h-4 w-4" />
              </div>
              <span className="font-bold text-base">TechX ProjectHub</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Discover Projects. Buy Projects. Get Expert Guidance. Built by TechXSolutions Academy for BCA, MCA, B.Tech, BE, Diploma & B.Sc IT students across Gujarat & India.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              402, TechX Tower, SG Highway, Ahmedabad, Gujarat 380054
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Marketplace</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/projects" className="hover:text-white">All Software Projects</Link></li>
              <li><Link to="/categories" className="hover:text-white">Project Categories</Link></li>
              <li><Link to="/languages/python" className="hover:text-white">Python & AI/ML Projects</Link></li>
              <li><Link to="/languages/mern-stack" className="hover:text-white">React & Node.js Projects</Link></li>
              <li><Link to="/consultations/book" className="hover:text-white">Book Paid Consultation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Support & Verification</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-white">About TechXSolutions Academy</Link></li>
              <li><Link to="/faq" className="hover:text-white">Frequently Asked Questions</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
              <li>
                <Link to="/verify-certificate" className="inline-flex items-center gap-1 hover:text-white text-sky-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verify Service Certificate
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Legal Policies</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/legal/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link to="/legal/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/legal/refund-policy" className="hover:text-white">Refund & Cancellation Policy</Link></li>
              <li><Link to="/legal/license-policy" className="hover:text-white">Project Usage & License Policy</Link></li>
              <li><Link to="/legal/certificate-policy" className="hover:text-white">Company Certificate Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} TechXSolutions Academy • TechX ProjectHub. All prices in INR. Timezone: Asia/Kolkata (IST).
        </div>
      </footer>
    </div>
  );
}
