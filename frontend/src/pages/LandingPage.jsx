import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Link2, 
  ArrowRight, 
  BarChart3, 
  QrCode, 
  ShieldCheck, 
  Zap, 
  FileSpreadsheet,
  MousePointerClick
} from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="relative z-10 flex flex-col items-center">
      {/* Hero Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-xs text-brand-300 font-semibold mb-6 animate-fade-in">
        <Zap className="h-3 w-3 text-brand-400" />
        <span>The modern link management engine</span>
      </div>

      {/* Hero Title */}
      <h1 className="text-center text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mb-6 leading-tight">
        Shorten Links.{' '}
        <span className="bg-gradient-to-r from-brand-400 via-pink-400 to-brand-500 bg-clip-text text-transparent">
          Track Analytics.
        </span>{' '}
        Grow Audiences.
      </h1>

      {/* Hero Subtitle */}
      <p className="text-center text-slate-400 text-lg sm:text-xl max-w-2xl mb-10 leading-relaxed">
        Linkly is a premium, developer-first URL shortener designed to build beautiful links, generate dynamic QR codes, and measure click-through engagement with powerful, real-time analytics.
      </p>

      {/* Hero Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-20">
        {user ? (
          <Link
            to="/dashboard"
            className="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-600 to-pink-600 text-white font-semibold rounded-xl shadow-xl hover:shadow-brand-500/25 hover:scale-[1.03] active:scale-[0.97] transition-all duration-200"
          >
            Go to Dashboard
            <ArrowRight className="h-5 w-5" />
          </Link>
        ) : (
          <>
            <Link
              to="/register"
              className="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-600 to-pink-600 text-white font-semibold rounded-xl shadow-xl hover:shadow-brand-500/25 hover:scale-[1.03] active:scale-[0.97] transition-all duration-200"
            >
              Get Started for Free
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 border border-slate-800 text-slate-300 font-semibold rounded-xl hover:bg-slate-800 transition-all duration-200"
            >
              Sign In
            </Link>
          </>
        )}
      </div>

      {/* Feature section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mb-12">
        <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3">
          <div className="h-10 w-10 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
            <Zap className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-lg">Instant Shortening</h3>
          <p className="text-sm text-slate-400">Shorten links in milliseconds. Apply custom aliases or expiration timers seamlessly.</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3">
          <div className="h-10 w-10 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
            <BarChart3 className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-lg">Granular Analytics</h3>
          <p className="text-sm text-slate-400">Track operating systems, device types, browser clients, and IP click locations in real-time.</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-lg">Bulk Import Service</h3>
          <p className="text-sm text-slate-400">Upload CSV batches containing original URLs and custom aliases for fast bulk mapping.</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
