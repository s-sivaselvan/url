import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { Link2, ArrowLeft, Globe, Settings, Calendar, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const CreateUrlPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ originalUrl: '', customAlias: '', expiryDate: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.originalUrl) {
      newErrors.originalUrl = 'Original URL is required';
    } else {
      let isValid = false;
      try {
        const urlToCheck = formData.originalUrl.includes('://') 
          ? formData.originalUrl 
          : 'http://' + formData.originalUrl;
        const parsed = new URL(urlToCheck);
        isValid = !!parsed.hostname;
      } catch (e) {
        isValid = false;
      }
      
      if (!isValid) {
        newErrors.originalUrl = 'Please provide a valid destination URL (e.g. https://example.com)';
      }
    }

    if (formData.customAlias) {
      const aliasRegex = /^[a-zA-Z0-9_-]{3,20}$/;
      if (!aliasRegex.test(formData.customAlias)) {
        newErrors.customAlias = 'Custom alias must be 3-20 characters long and can contain letters, numbers, hyphens and underscores.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await api.post('/url/create', {
        originalUrl: formData.originalUrl,
        customAlias: formData.customAlias || undefined,
        expiryDate: formData.expiryDate || undefined,
      });

      if (response.data.success) {
        toast.success('Short link generated successfully!');
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('URL Creation error:', err);
      const errorMsg = err.response?.data?.message || 'Failed to shorten URL. Please try again.';
      toast.error(errorMsg);
      setErrors({ apiError: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in relative z-10">
      
      {/* Back button */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="glass-panel p-8 rounded-2xl shadow-2xl relative">
        <div className="absolute top-[-10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-brand-500/10 blur-[90px] pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-pink-500 shadow-md">
            <Link2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white">Create Short Link</h2>
            <p className="text-sm text-slate-400 mt-0.5">Shorten lengthy links and optionally configure customization options</p>
          </div>
        </div>

        {/* Global Errors */}
        {errors.apiError && (
          <div className="p-3 mb-6 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs font-medium">
            {errors.apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Destination URL */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-brand-400" />
              Destination URL <span className="text-[10px] text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="originalUrl"
              placeholder="https://www.example.com/products/category/item-detail-long-id-183749"
              value={formData.originalUrl}
              onChange={handleChange}
              className={`
                w-full bg-slate-900 border rounded-xl py-3 px-4 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all
                ${errors.originalUrl ? 'border-rose-500/50' : 'border-slate-800 focus:border-brand-500'}
              `}
              required
            />
            {errors.originalUrl ? (
              <span className="text-[11px] text-rose-400 font-medium">{errors.originalUrl}</span>
            ) : (
              <p className="text-[11px] text-slate-500">Must include the protocol (http:// or https://).</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Custom Alias */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Settings className="h-3.5 w-3.5 text-brand-400" />
                Custom Alias <span className="text-[10px] text-slate-500">(Optional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-slate-500 font-mono text-sm">/</span>
                <input
                  type="text"
                  name="customAlias"
                  placeholder="github"
                  value={formData.customAlias}
                  onChange={handleChange}
                  className={`
                    w-full bg-slate-900 border rounded-xl py-3 pl-8 pr-4 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all
                    ${errors.customAlias ? 'border-rose-500/50' : 'border-slate-800 focus:border-brand-500'}
                  `}
                />
              </div>
              {errors.customAlias ? (
                <span className="text-[11px] text-rose-400 font-medium">{errors.customAlias}</span>
              ) : (
                <p className="text-[11px] text-slate-500">Create a personalized link (e.g. /myportfolio).</p>
              )}
            </div>

            {/* Expiry Date */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-brand-400" />
                Expiration Date <span className="text-[10px] text-slate-500">(Optional)</span>
              </label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]} // Expiry can't be in the past
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all focus:border-brand-500"
              />
              <p className="text-[11px] text-slate-500">Link will stop redirecting after this date.</p>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-4 flex gap-4">
            <Link
              to="/dashboard"
              className="flex-1 py-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-center transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-brand-600 to-pink-600 hover:shadow-lg hover:shadow-brand-500/20 text-white font-semibold rounded-xl hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-all"
            >
              {loading ? 'Creating Link...' : 'Generate Short URL'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUrlPage;
