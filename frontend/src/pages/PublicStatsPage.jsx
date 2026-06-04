import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  BarChart2, 
  Calendar, 
  MousePointerClick, 
  Clock, 
  ArrowLeft, 
  ExternalLink,
  Link2,
  Copy,
  Check
} from 'lucide-react';
import toast from 'react-hot-toast';

const PublicStatsPage = () => {
  const { shortCode } = useParams();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchPublicStats();
  }, [shortCode]);

  const fetchPublicStats = async () => {
    setLoading(true);
    setError(null);
    try {
      // Direct call to public stats API endpoint (bypass JWT checking)
      const response = await axios.get(`/api/stats/${shortCode}`);
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching public stats:', err);
      setError(err.response?.data?.message || 'Failed to retrieve stats for this code.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    const fullUrl = `${window.location.origin}/${shortCode}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    toast.success('Short link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isExpired = (expiryDate) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent mb-2"></div>
        <span className="text-slate-400 text-xs font-semibold">Loading Public Performance Stats...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto py-12 animate-fade-in text-center">
        <div className="glass-panel p-8 rounded-2xl border border-slate-800">
          <div className="h-12 w-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-450 flex items-center justify-center mx-auto mb-4">
            <Link2 className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Public Stats Offline</h2>
          <p className="text-slate-400 text-sm mt-2">{error}</p>
          <div className="mt-6 flex flex-col gap-2">
            <Link
              to="/"
              className="py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm transition-all"
            >
              Go to Linkly Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const linkExpired = isExpired(stats.expiryDate);
  const fullShortLink = `${window.location.origin}/${stats.shortCode}`;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in relative z-10">
      
      {/* Optional Go Back */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm font-medium mb-8 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Return Home
      </Link>

      {/* Main card */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl shadow-2xl relative mb-8">
        <div className="absolute top-[-10%] left-[-10%] w-[35%] h-[35%] rounded-full bg-brand-500/10 blur-[80px] pointer-events-none"></div>

        {/* Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-900 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center rounded-xl shadow">
              <BarChart2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white">Link Performance Dashboard</h1>
              <p className="text-xs text-slate-500 mt-0.5">Publicly verifiable URL traffic report</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-400">
            Status:{' '}
            <span className={`font-bold ${linkExpired ? 'text-rose-450' : 'text-emerald-400'}`}>
              {linkExpired ? 'Expired' : 'Active'}
            </span>
          </div>
        </div>

        {/* Short & Original Link Details */}
        <div className="space-y-4 mb-8">
          <div>
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Short URL</span>
            <div className="flex items-center gap-2 mt-1 bg-slate-900 border border-slate-800/80 rounded-xl p-3">
              <a
                href={fullShortLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 font-bold text-brand-400 hover:text-brand-300 text-sm truncate flex items-center gap-1"
              >
                {fullShortLink}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                onClick={handleCopyLink}
                className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 rounded-lg text-slate-400 hover:text-white transition-colors"
                title="Copy Link"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Destination URL</span>
            <div className="mt-1 bg-slate-900/40 border border-slate-800/50 rounded-xl p-3 font-medium text-xs text-slate-300 break-all leading-relaxed">
              {stats.originalUrl}
            </div>
          </div>
        </div>

        {/* Key Indicators Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Clicks */}
          <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-xl flex items-center gap-4 shadow">
            <div className="h-10 w-10 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center">
              <MousePointerClick className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Total Clicks</span>
              <span className="text-xl font-black text-white mt-0.5">{stats.clickCount.toLocaleString()}</span>
            </div>
          </div>

          {/* Creation Date */}
          <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-xl flex items-center gap-4 shadow">
            <div className="h-10 w-10 rounded-lg bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Creation Date</span>
              <span className="text-xs font-semibold text-slate-350 mt-1 block truncate">
                {new Date(stats.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Last Visited */}
          <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-xl flex items-center gap-4 shadow">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Last Visit</span>
              <span className="text-xs font-semibold text-slate-350 mt-1 block truncate">
                {stats.lastVisited ? new Date(stats.lastVisited).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Never'}
              </span>
            </div>
          </div>

        </div>

        {/* Detailed timestamps logs */}
        {stats.lastVisited && (
          <div className="mt-8 pt-6 border-t border-slate-900">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">Extended Audit Log</span>
            <div className="text-xs text-slate-400 space-y-1 bg-slate-900/20 border border-slate-850/60 p-4 rounded-xl">
              <p>• Created on: <strong className="text-slate-300">{formatDate(stats.createdAt)}</strong></p>
              <p>• Last dynamic ping click: <strong className="text-slate-300">{formatDate(stats.lastVisited)}</strong></p>
              {stats.expiryDate && (
                <p>• Programmed expiration: <strong className="text-slate-350">{formatDate(stats.expiryDate)}</strong></p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default PublicStatsPage;
