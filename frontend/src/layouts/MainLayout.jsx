import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Link2, 
  LayoutDashboard, 
  PlusCircle, 
  UploadCloud, 
  LogOut, 
  Menu, 
  X, 
  User,
  ExternalLink
} from 'lucide-react';

const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();

  // Fallback display name when `user.name` is missing
  const displayName = user ? (user.name || (user.email ? user.email.split('@')[0] : 'User')) : null;
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Shorten URL', path: '/dashboard/create', icon: PlusCircle },
    { name: 'Bulk Shortener', path: '/dashboard/bulk', icon: UploadCloud },
  ];

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col overflow-x-hidden">
      {/* Background Decorative Glow Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/10 blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-pink-500/5 blur-[150px] pointer-events-none"></div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-600 to-pink-500 shadow-md group-hover:scale-105 transition-all">
              <Link2 className="h-5 w-5 text-white" />
            </div>
            <span className="font-extrabold text-xl bg-gradient-to-r from-white via-slate-200 to-brand-400 bg-clip-text text-transparent">
              Linkly
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          {user && (
            <nav className="hidden md:flex gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  className={({ isActive }) => `
                    flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'bg-brand-500/15 text-brand-300 border border-brand-500/20' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
                    }
                  `}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </NavLink>
              ))}
            </nav>
          )}

          {/* User controls / Auth actions */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
                  <User className="h-3.5 w-3.5 text-brand-400" />
                  <span>{displayName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all duration-200"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link 
                  to="/login" 
                  className="text-sm font-medium text-slate-400 hover:text-white px-3 py-2 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-brand-600 to-pink-600 rounded-lg shadow-lg hover:shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-slate-950/95 backdrop-blur-lg pt-16 animate-fade-in">
          <nav className="flex flex-col p-6 gap-4">
            {user ? (
              <>
                <div className="pb-4 mb-2 border-b border-slate-800 flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-300 font-semibold">
                    {String(displayName).charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{displayName}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 py-3 px-4 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-medium hover:bg-slate-800 transition-colors"
                  >
                    <item.icon className="h-5 w-5 text-brand-400" />
                    {item.name}
                  </Link>
                ))}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-3 py-3 px-4 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 font-medium hover:bg-rose-500/20 transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-3 mt-4">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 rounded-lg border border-slate-800 text-slate-300 font-semibold hover:bg-slate-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 rounded-lg bg-gradient-to-r from-brand-600 to-pink-600 text-white font-semibold shadow-lg hover:opacity-90 transition-opacity"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900/60 bg-slate-950 py-4 mt-auto text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} Linkly. All rights reserved.</p>
        <p className="mt-1 text-slate-600">
          This project is a part of a hackathon run by{' '}
          <a 
            href="https://katomaran.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="hover:text-brand-400 font-medium inline-flex items-center gap-0.5"
          >
            Katomaran <ExternalLink className="h-3 w-3" />
          </a>
        </p>
      </footer>
    </div>
  );
};

export default MainLayout;
