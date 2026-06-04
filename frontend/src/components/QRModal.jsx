import React from 'react';
import { X, Download, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const QRModal = ({ isOpen, onClose, url }) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen || !url) return null;

  // Dynamically assemble short URL if not saved as absolute
  const getShortUrl = () => {
    if (url.shortCode) {
      const backendBaseUrl = window.location.origin; // Vite proxied or current frontend URL
      return `${backendBaseUrl}/${url.shortCode}`;
    }
    return '';
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getShortUrl());
    setCopied(true);
    toast.success('Short link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    try {
      const link = document.createElement('a');
      link.href = url.qrCodeUrl;
      link.download = `qrcode-${url.shortCode || 'link'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('QR Code downloaded successfully.');
    } catch (err) {
      console.error('Download failed:', err);
      toast.error('Could not download QR code.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm md:max-w-3xl glass-panel p-4 md:p-6 rounded-2xl shadow-2xl relative border border-slate-800 animate-fade-in max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Left: QR image */}
          <div className="flex-shrink-0 w-full md:w-1/2 flex items-center justify-center">
            <div className="p-4 bg-white rounded-xl shadow-inner border border-slate-200">
              <img
                src={url.qrCodeUrl}
                alt={`QR Code for ${url.shortCode}`}
                className="w-40 h-40 sm:w-48 sm:h-48 md:w-64 md:h-64 object-contain"
              />
            </div>
          </div>

          {/* Right: header, link, actions */}
          <div className="flex-1 w-full">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-white">QR Code Generator</h3>
              <p className="text-xs text-slate-400 mt-1">Scan or download this QR code for your link</p>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-2.5 mb-4">
              <span className="flex-1 text-xs font-mono truncate text-slate-300 select-all">
                {getShortUrl()}
              </span>
              <button
                onClick={handleCopyLink}
                className="p-1.5 text-slate-400 hover:text-brand-400 transition-colors"
                title="Copy Link"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              <button
                onClick={handleDownload}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-brand-600 to-pink-600 hover:shadow-lg hover:shadow-brand-500/20 text-white font-semibold rounded-xl hover:scale-[1.01] active:scale-[0.99] transition-all"
              >
                <Download className="h-4 w-4" />
                Download QR
              </button>

              <button
                onClick={onClose}
                className="flex-1 py-3 bg-slate-900 border border-slate-800 text-slate-300 font-semibold rounded-xl hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRModal;
