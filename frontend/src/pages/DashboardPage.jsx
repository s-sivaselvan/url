import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import QRModal from '../components/QRModal';
import { 
  Plus, 
  Search, 
  Copy, 
  Check, 
  QrCode, 
  BarChart3, 
  Trash2, 
  Edit2, 
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Eye,
  Calendar,
  X,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const navigate = useNavigate();
  
  // Data State
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [copiedId, setCopiedId] = useState(null);

  // Filter States
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modal States
  const [selectedUrlForQr, setSelectedUrlForQr] = useState(null);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [selectedUrlForEdit, setSelectedUrlForEdit] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({ originalUrl: '', customAlias: '', expiryDate: '' });
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    fetchUrls();
  }, [page, sortBy, sortOrder, search]);

  const fetchUrls = async () => {
    setLoading(true);
    try {
      const response = await api.get('/url/all', {
        params: {
          page,
          search,
          sortBy,
          sortOrder,
          limit: 10
        }
      });
      if (response.data.success) {
        setUrls(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching URLs:', err);
      toast.error('Failed to retrieve URLs.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearch('');
    setPage(1);
  };

  const handleCopy = (urlObj) => {
    const fullUrl = `${window.location.origin}/${urlObj.shortCode}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(urlObj._id);
    toast.success('Link copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (urlId) => {
    if (!window.confirm('Are you sure you want to delete this short URL and all its analytics?')) {
      return;
    }

    try {
      const response = await api.delete(`/url/${urlId}`);
      if (response.data.success) {
        toast.success('URL deleted successfully');
        fetchUrls();
      }
    } catch (err) {
      console.error('Delete failed:', err);
      toast.error(err.response?.data?.message || 'Failed to delete URL');
    }
  };

  // Open Edit Modal
  const openEditModal = (urlObj) => {
    setSelectedUrlForEdit(urlObj);
    setEditFormData({
      originalUrl: urlObj.originalUrl,
      customAlias: urlObj.customAlias || '',
      expiryDate: urlObj.expiryDate ? new Date(urlObj.expiryDate).toISOString().split('T')[0] : ''
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editFormData.originalUrl) {
      toast.error('Destination URL is required');
      return;
    }

    setEditLoading(true);
    try {
      const response = await api.put(`/url/${selectedUrlForEdit._id}`, {
        originalUrl: editFormData.originalUrl,
        customAlias: editFormData.customAlias || undefined,
        expiryDate: editFormData.expiryDate ? new Date(editFormData.expiryDate) : null
      });

      if (response.data.success) {
        toast.success('URL updated successfully');
        setIsEditOpen(false);
        fetchUrls();
      }
    } catch (err) {
      console.error('Edit URL failed:', err);
      toast.error(err.response?.data?.message || 'Failed to update URL');
    } finally {
      setEditLoading(false);
    }
  };

  // Format Date Helper
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Check if Expired Helper
  const isExpired = (expiryDate) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  return (
    <div className="relative z-10 animate-fade-in">
      
      {/* Dashboard Top bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Your Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Manage, analyze and download custom shortened links</p>
        </div>
        <Link
          to="/dashboard/create"
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-brand-600 to-pink-600 hover:shadow-lg hover:shadow-brand-500/20 text-white font-semibold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <Plus className="h-5 w-5" />
          Shorten New URL
        </Link>
      </div>

      {/* Filter and Search Panel */}
      <div className="glass-panel p-4 rounded-xl mb-6 flex flex-col md:flex-row justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search original or short link..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-9 pr-8 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Search
          </button>
        </form>

        {/* Sort Controls */}
        <div className="flex gap-2.5 items-center">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Sort By</span>
          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
            className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="createdAt">Created Date</option>
            <option value="clickCount">Total Clicks</option>
            <option value="updatedAt">Last Modified</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => { setSortOrder(e.target.value); setPage(1); }}
            className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
          
          <button
            onClick={fetchUrls}
            title="Refresh Links"
            className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* URL Listing Table / Grid */}
      {loading ? (
        <div className="glass-panel p-8 rounded-2xl flex flex-col items-center justify-center min-h-[300px]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent mb-2"></div>
          <span className="text-slate-400 text-sm">Fetching URL records...</span>
        </div>
      ) : urls.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center flex flex-col items-center justify-center min-h-[300px]">
          <div className="h-16 w-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-slate-500 mb-4 shadow-md">
            <Search className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-white">No Short Links Found</h3>
          <p className="text-slate-500 text-sm max-w-sm mt-2">
            {search 
              ? `No URL match found for "${search}". Try checking your spelling or clear search.` 
              : "You haven't shortened any links yet. Start now and track detailed performance analytics!"
            }
          </p>
          {!search && (
            <Link
              to="/dashboard/create"
              className="mt-6 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all"
            >
              Shorten Your First Link
            </Link>
          )}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-850 shadow-xl mb-6">
          {/* Desktop / Tablet Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/60 border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Original URL</th>
                  <th className="px-6 py-4">Short URL</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4 text-center">Clicks</th>
                  <th className="px-6 py-4">Expiry</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {urls.map((urlObj) => {
                  const isLinkExpired = isExpired(urlObj.expiryDate);
                  const fullShortUrl = `${window.location.origin}/${urlObj.shortCode}`;
                  
                  return (
                    <tr key={urlObj._id} className="hover:bg-slate-900/35 transition-colors group">
                      {/* Original URL */}
                      <td className="px-6 py-4 max-w-xs sm:max-w-sm">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-semibold text-slate-200 truncate" title={urlObj.originalUrl}>
                            {urlObj.originalUrl}
                          </span>
                          {urlObj.customAlias && (
                            <span className="text-[10px] w-fit font-medium text-pink-400 bg-pink-500/10 border border-pink-500/20 px-1.5 py-0.5 rounded">
                              Alias: /{urlObj.customAlias}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Short Link */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={fullShortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-400 hover:text-brand-300 font-semibold text-sm inline-flex items-center gap-0.5"
                          >
                            /{urlObj.shortCode}
                            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                          <button
                            onClick={() => handleCopy(urlObj)}
                            className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-colors"
                            title="Copy link"
                          >
                            {copiedId === urlObj._id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Date Created */}
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {formatDate(urlObj.createdAt)}
                      </td>

                      {/* Clicks */}
                      <td className="px-6 py-4 text-center">
                        <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                          {urlObj.clickCount.toLocaleString()}
                        </span>
                      </td>

                      {/* Expiry */}
                      <td className="px-6 py-4 text-xs">
                        {urlObj.expiryDate ? (
                          <span className={`inline-flex items-center gap-1 font-semibold ${isLinkExpired ? 'text-rose-400' : 'text-emerald-400'}`}>
                            <Calendar className="h-3 w-3" />
                            {isLinkExpired ? 'Expired' : formatDate(urlObj.expiryDate)}
                          </span>
                        ) : (
                          <span className="text-slate-500">No Limit</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          {/* QR Code */}
                          <button
                            onClick={() => { setSelectedUrlForQr(urlObj); setIsQrOpen(true); }}
                            className="p-1.5 bg-slate-900 border border-slate-800 hover:bg-brand-500/10 hover:border-brand-500/20 text-slate-400 hover:text-brand-300 rounded-lg transition-all"
                            title="View QR Code"
                          >
                            <QrCode className="h-4 w-4" />
                          </button>

                          {/* Analytics */}
                          <Link
                            to={`/dashboard/analytics/${urlObj._id}`}
                            className="p-1.5 bg-slate-900 border border-slate-800 hover:bg-brand-500/10 hover:border-brand-500/20 text-slate-400 hover:text-brand-300 rounded-lg transition-all"
                            title="Analytics Dashboard"
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Link>

                          {/* Public Stats */}
                          <Link
                            to={`/stats/${urlObj.shortCode}`}
                            className="p-1.5 bg-slate-900 border border-slate-800 hover:bg-pink-500/10 hover:border-pink-500/20 text-slate-400 hover:text-pink-300 rounded-lg transition-all"
                            title="Public Performance Stats"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>

                          {/* Edit */}
                          <button
                            onClick={() => openEditModal(urlObj)}
                            className="p-1.5 bg-slate-900 border border-slate-800 hover:bg-blue-500/10 hover:border-blue-500/20 text-slate-400 hover:text-blue-350 rounded-lg transition-all"
                            title="Edit URL Destination"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(urlObj._id)}
                            className="p-1.5 bg-slate-900 border border-slate-800 hover:bg-rose-500/15 hover:border-rose-500/20 text-slate-400 hover:text-rose-450 rounded-lg transition-all"
                            title="Delete Short Link"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile: stacked cards */}
          <div className="sm:hidden p-3 space-y-3">
            {urls.map((urlObj) => {
              const isLinkExpired = isExpired(urlObj.expiryDate);
              const fullShortUrl = `${window.location.origin}/${urlObj.shortCode}`;

              return (
                <div key={urlObj._id} className="glass-panel p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <a href={fullShortUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-400 truncate">
                          /{urlObj.shortCode}
                        </a>
                        <span className="text-xs text-slate-500">· {formatDate(urlObj.createdAt)}</span>
                      </div>
                      <p className="text-sm text-slate-200 truncate mt-1" title={urlObj.originalUrl}>{urlObj.originalUrl}</p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="text-xs text-slate-400">Clicks</div>
                      <div className="mt-1 px-2 py-1 text-xs font-bold rounded-full bg-slate-900 border border-slate-800 text-slate-300">{urlObj.clickCount.toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleCopy(urlObj)} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-white">
                        {copiedId === urlObj._id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </button>
                      <button onClick={() => { setSelectedUrlForQr(urlObj); setIsQrOpen(true); }} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-brand-300">
                        <QrCode className="h-4 w-4" />
                      </button>
                      <Link to={`/dashboard/analytics/${urlObj._id}`} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-brand-300">
                        <BarChart3 className="h-4 w-4" />
                      </Link>
                      <Link to={`/stats/${urlObj.shortCode}`} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-pink-300">
                        <Eye className="h-4 w-4" />
                      </Link>
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => openEditModal(urlObj)} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-blue-350">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(urlObj._id)} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-rose-400">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="bg-slate-900/50 border-t border-slate-850 px-6 py-4 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Showing Page <strong className="text-slate-200">{pagination.page}</strong> of{' '}
                <strong className="text-slate-200">{pagination.pages}</strong> ({pagination.total} total links)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => setPage(pagination.page - 1)}
                  className="p-2 border border-slate-800 rounded-lg bg-slate-950 text-slate-400 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setPage(pagination.page + 1)}
                  className="p-2 border border-slate-800 rounded-lg bg-slate-950 text-slate-400 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* QR MODAL */}
      <QRModal
        isOpen={isQrOpen}
        onClose={() => { setIsQrOpen(false); setSelectedUrlForQr(null); }}
        url={selectedUrlForQr}
      />

      {/* EDIT MODAL */}
      {isEditOpen && selectedUrlForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-panel p-6 rounded-2xl shadow-2xl relative border border-slate-800 animate-fade-in">
            <button
              onClick={() => setIsEditOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-lg font-bold text-white">Edit Shortened URL</h3>
              <p className="text-xs text-slate-400 mt-1">Modify original destination, custom alias or expiration date</p>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              {/* Destination URL */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Destination URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/very-long-product-details-link"
                  value={editFormData.originalUrl}
                  onChange={(e) => setEditFormData({ ...editFormData, originalUrl: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
                  required
                />
              </div>

              {/* Custom Alias */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Custom Alias <span className="text-[10px] text-slate-500">(Optional)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-2.5 text-sm text-slate-500 font-mono">/</span>
                  <input
                    type="text"
                    placeholder="portfolio"
                    value={editFormData.customAlias}
                    onChange={(e) => setEditFormData({ ...editFormData, customAlias: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-8 pr-4 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>

              {/* Expiry Date */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Expiry Date <span className="text-[10px] text-slate-500">(Optional)</span>
                </label>
                <input
                  type="date"
                  value={editFormData.expiryDate}
                  onChange={(e) => setEditFormData({ ...editFormData, expiryDate: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="flex-1 py-3 bg-slate-900 border border-slate-800 text-slate-300 font-semibold rounded-xl hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="flex-1 py-3 bg-gradient-to-r from-brand-600 to-pink-600 hover:shadow-lg hover:shadow-brand-500/20 text-white font-semibold rounded-xl disabled:opacity-50 transition-all"
                >
                  {editLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
