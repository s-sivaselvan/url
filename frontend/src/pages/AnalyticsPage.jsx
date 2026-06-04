import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { 
  ArrowLeft, 
  MousePointerClick, 
  Clock, 
  Calendar, 
  ExternalLink,
  Laptop,
  Globe,
  Monitor,
  Activity,
  CalendarDays
} from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

const AnalyticsPage = () => {
  const { urlId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, [urlId]);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/analytics/${urlId}`);
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err.response?.data?.message || 'Failed to retrieve analytics details.');
      toast.error('Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent mb-2"></div>
        <span className="text-slate-400 text-xs font-semibold">Generating analytics charts...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto py-12 text-center animate-fade-in">
        <div className="glass-panel p-8 rounded-2xl border border-slate-800">
          <h2 className="text-xl font-bold text-white">Analytics Offline</h2>
          <p className="text-slate-400 text-sm mt-2">{error || 'Data is unavailable.'}</p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { url, stats } = data;
  const fullShortLink = `${window.location.origin}/${url.shortCode}`;

  return (
    <div className="animate-fade-in relative z-10 space-y-8">
      
      {/* Top action header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="p-2 border border-slate-800 bg-slate-900 text-slate-400 hover:text-white rounded-xl transition-colors"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              Link Analytics
              <span className="text-xs font-normal text-slate-500 font-mono">({url.shortCode})</span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">Real-time engagement click-stream reporting</p>
          </div>
        </div>
        
        {/* Short & original detail */}
        <div className="flex gap-2">
          <a
            href={fullShortLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-slate-800 bg-slate-900 text-brand-400 hover:text-brand-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            Visit Link
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* URL Detail Summary Cards */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row justify-between gap-6">
        <div className="space-y-1.5 flex-1">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Destination</span>
          <p className="text-sm font-semibold text-slate-200 truncate pr-4" title={url.originalUrl}>
            {url.originalUrl}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 shrink-0">
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Short Path</span>
            <span className="text-sm font-bold text-brand-400">/{url.shortCode}</span>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Total Clicks</span>
            <span className="text-sm font-bold text-white">{stats.totalClicks.toLocaleString()}</span>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Created</span>
            <span className="text-sm text-slate-350">{new Date(url.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' })}</span>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Last Visit</span>
            <span className="text-sm text-slate-350 truncate block max-w-[100px]" title={formatDate(stats.lastVisit)}>
              {stats.lastVisit ? new Date(stats.lastVisit).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Never'}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Click Trend Line chart (Span 2) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col h-[350px]">
          <div className="flex items-center gap-1.5 mb-4">
            <Activity className="h-4.5 w-4.5 text-brand-400" />
            <h3 className="text-sm font-bold text-white">Daily Traffic Trend</h3>
            <span className="text-[10px] text-slate-500 ml-auto font-medium bg-slate-900 px-2 py-0.5 rounded border border-slate-850">Last 7 Days</span>
          </div>
          
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.dailyTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="date" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="clicks" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorClicks)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Device Distribution Pie Chart */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl flex flex-col h-[350px]">
          <div className="flex items-center gap-1.5 mb-4">
            <Laptop className="h-4.5 w-4.5 text-pink-400" />
            <h3 className="text-sm font-bold text-white">Device Breakdown</h3>
          </div>

          <div className="flex-1 flex items-center justify-center text-xs relative">
            {stats.deviceDist.length === 0 ? (
              <span className="text-slate-500">No visitor device logs yet.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.deviceDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {stats.deviceDist.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconSize={8}
                    formatter={(value) => <span className="text-slate-400 text-[11px] capitalize">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Browser Distribution Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col h-[320px]">
          <div className="flex items-center gap-1.5 mb-4">
            <Globe className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Browser Distribution</h3>
          </div>
          <div className="flex-1 w-full text-xs">
            {stats.browserDist.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500">No browser data.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.browserDist} layout="vertical" margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} horizontal={false} />
                  <XAxis type="number" stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" tickLine={false} axisLine={false} width={80} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  />
                  <Bar dataKey="value" fill="#ec4899" radius={[0, 6, 6, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* OS Distribution Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col h-[320px]">
          <div className="flex items-center gap-1.5 mb-4">
            <Monitor className="h-4.5 w-4.5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Operating Systems</h3>
          </div>
          <div className="flex-1 w-full text-xs">
            {stats.osDist.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500">No OS logs.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.osDist} layout="vertical" margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} horizontal={false} />
                  <XAxis type="number" stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" tickLine={false} axisLine={false} width={80} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 6, 6, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Info panel */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col h-[320px] justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-3">
              <CalendarDays className="h-4.5 w-4.5 text-brand-400" />
              <h3 className="text-sm font-bold text-white">Link Expiration Stats</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Managing short links effectively includes link sunsetting rules. Expiration limits protect targets from unwanted traffic after seasonal campaigns or product releases conclude.
            </p>
          </div>
          
          <div className="p-4 bg-slate-900 border border-slate-850 rounded-xl space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold uppercase tracking-wider">Expiry Config:</span>
              <span className="font-bold text-slate-300">
                {url.expiryDate ? new Date(url.expiryDate).toLocaleDateString() : 'Infinite Redirects'}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold uppercase tracking-wider">Link Age:</span>
              <span className="font-bold text-slate-350">
                {Math.floor((new Date() - new Date(url.createdAt)) / (1000 * 60 * 60 * 24))} Days Old
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Recent Visits Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-850 shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <h3 className="text-sm font-bold text-white">Recent Visitors Log</h3>
          <span className="text-[10px] text-slate-500 font-medium">Showing Last 15 Entries</span>
        </div>
        <div>
          {/* Desktop / Tablet Table */}
          <div className="hidden sm:block overflow-x-auto">
            {stats.recentVisits.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No visitor records matching this link yet. Click details populate automatically.</div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 border-b border-slate-900 font-semibold uppercase tracking-wider">
                    <th className="px-6 py-3">Timestamp</th>
                    <th className="px-6 py-3">IP Address</th>
                    <th className="px-6 py-3">Browser</th>
                    <th className="px-6 py-3">Operating System</th>
                    <th className="px-6 py-3">Device Class</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {stats.recentVisits.map((visit) => (
                    <tr key={visit._id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="px-6 py-3.5 text-slate-400">{formatDate(visit.timestamp)}</td>
                      <td className="px-6 py-3.5 font-mono text-slate-300">{visit.ipAddress}</td>
                      <td className="px-6 py-3.5 text-slate-300">{visit.browser}</td>
                      <td className="px-6 py-3.5 text-slate-300">{visit.os}</td>
                      <td className="px-6 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold capitalize ${
                          visit.device === 'desktop' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                          visit.device === 'mobile' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {visit.device}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Mobile: stacked visitor cards */}
          <div className="sm:hidden p-3 space-y-3">
            {stats.recentVisits.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No visitor records matching this link yet. Click details populate automatically.</div>
            ) : (
              stats.recentVisits.map((visit) => (
                <div key={visit._id} className="glass-panel p-3 rounded-xl border border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">{formatDate(visit.timestamp)}</span>
                        <span className="ml-2 font-mono text-xs text-slate-300 truncate">{visit.ipAddress}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-sm text-slate-300">
                        <span className="truncate">{visit.browser}</span>
                        <span className="truncate">{visit.os}</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold capitalize ${
                        visit.device === 'desktop' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        visit.device === 'mobile' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' :
                        'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {visit.device}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default AnalyticsPage;
