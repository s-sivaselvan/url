import React from 'react';
import { Link } from 'react-router-dom';
import { Link2, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="max-w-md mx-auto py-16 text-center animate-fade-in relative z-10">
      <div className="glass-panel p-8 rounded-2xl border border-slate-800 shadow-2xl relative">
        <div className="absolute top-[-10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-brand-500/10 blur-[80px] pointer-events-none"></div>

        {/* Header Icon */}
        <div className="h-16 w-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-slate-500 mx-auto mb-6 shadow-md">
          <Link2 className="h-8 w-8 text-brand-400 rotate-45" />
        </div>

        <h1 className="text-6xl font-black text-white tracking-wider mb-2">404</h1>
        <h2 className="text-xl font-extrabold text-white mb-2">Page Not Found</h2>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>

        <div className="flex flex-col gap-3">
          <Link
            to="/dashboard"
            className="w-full py-3 bg-gradient-to-r from-brand-600 to-pink-600 hover:shadow-lg hover:shadow-brand-500/20 text-white font-semibold rounded-xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
          >
            Go to Dashboard
          </Link>
          <Link
            to="/"
            className="w-full py-3 bg-slate-900 border border-slate-800 text-slate-350 hover:text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
