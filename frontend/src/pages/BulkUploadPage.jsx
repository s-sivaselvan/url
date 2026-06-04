import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { 
  ArrowLeft, 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Download,
  Info,
  Copy,
  Check
} from 'lucide-react';
import toast from 'react-hot-toast';

const BulkUploadPage = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toast.error('Please upload a valid CSV file.');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setReport(null); // reset report
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      if (droppedFile.type !== 'text/csv' && !droppedFile.name.endsWith('.csv')) {
        toast.error('Only CSV files are supported.');
        return;
      }
      setFile(droppedFile);
      setReport(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a CSV file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    try {
      const response = await api.post('/url/bulk', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setReport(response.data.report);
        toast.success(`Bulk upload completed! ${response.data.report.successCount} succeeded.`);
      }
    } catch (err) {
      console.error('Bulk upload failed:', err);
      toast.error(err.response?.data?.message || 'Error occurred during CSV processing.');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,originalUrl,customAlias\nhttps://www.github.com,github-link\nhttps://www.google.com,\nhttps://www.linkedin.com,myportfolio\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "bulk_url_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Short URL copied!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in relative z-10">
      
      {/* Back to Dashboard */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upload Form and instructions */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl shadow-xl">
            <h2 className="text-xl font-extrabold text-white mb-2">Bulk Shortener</h2>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Upload a CSV file containing multiple links to generate short codes and custom aliases in a single batch.
            </p>

            {/* Instruction list */}
            <div className="space-y-3 border-t border-slate-900 pt-4 mb-6">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-brand-400" />
                CSV Guidelines
              </h3>
              <ul className="text-xs text-slate-500 space-y-2 list-disc list-inside">
                <li>Headers must match: <code className="text-slate-300 font-semibold font-mono">originalUrl,customAlias</code></li>
                <li><code className="text-brand-400">originalUrl</code> is required and must begin with http:// or https://.</li>
                <li><code className="text-brand-400">customAlias</code> is optional, unique, and alphanumeric (3-20 chars).</li>
                <li>File size must not exceed 2MB.</li>
              </ul>
            </div>

            {/* Download Template Button */}
            <button
              onClick={downloadTemplate}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900 border border-slate-800 text-slate-350 hover:text-white rounded-xl text-xs font-semibold transition-all hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Download Template CSV
            </button>
          </div>
        </div>

        {/* Upload Drop Zone and Results */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl shadow-xl">
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`
                  border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200
                  ${file 
                    ? 'border-brand-500 bg-brand-500/5' 
                    : 'border-slate-800 hover:border-slate-700 bg-slate-900/10'
                  }
                `}
              >
                <input
                  type="file"
                  id="csv-file-upload"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="csv-file-upload" className="flex flex-col items-center cursor-pointer text-center w-full">
                  <UploadCloud className={`h-12 w-12 mb-3 transition-colors ${file ? 'text-brand-400' : 'text-slate-500'}`} />
                  {file ? (
                    <>
                      <span className="text-sm font-semibold text-slate-200 truncate max-w-xs">{file.name}</span>
                      <span className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(2)} KB • Click to swap file</span>
                    </>
                  ) : (
                    <>
                      <span className="text-sm font-semibold text-slate-300">Drag & drop your CSV file here</span>
                      <span className="text-xs text-slate-500 mt-1">or click to browse from explorer</span>
                    </>
                  )}
                </label>
              </div>

              {/* Submit button */}
              <div className="flex gap-4">
                {file && (
                  <button
                    type="button"
                    onClick={() => { setFile(null); setReport(null); }}
                    className="px-5 py-3 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-sm font-semibold transition-colors"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading || !file}
                  className="flex-1 py-3 bg-gradient-to-r from-brand-600 to-pink-600 hover:shadow-lg hover:shadow-brand-500/20 text-white font-semibold rounded-xl disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing CSV...
                    </>
                  ) : (
                    'Shorten All URLs'
                  )}
                </button>
              </div>
            </form>

            {/* Results Report Display */}
            {report && (
              <div className="mt-8 border-t border-slate-900 pt-6 animate-fade-in space-y-6">
                
                {/* Summary Cards */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-center">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Processed</span>
                    <p className="text-lg font-bold text-white mt-1">{report.totalProcessed}</p>
                  </div>
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-center">
                    <span className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider">Succeeded</span>
                    <p className="text-lg font-bold text-emerald-400 mt-1">{report.successCount}</p>
                  </div>
                  <div className="p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl text-center">
                    <span className="text-[10px] font-semibold text-rose-500 uppercase tracking-wider">Failed</span>
                    <p className="text-lg font-bold text-rose-400 mt-1">{report.failureCount}</p>
                  </div>
                </div>

                {/* Success Details */}
                {report.successes.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Shortened Links ({report.successCount})
                    </h3>
                    <div className="max-h-60 overflow-y-auto border border-slate-900 rounded-xl divide-y divide-slate-900">
                      {report.successes.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-slate-900/10 text-xs hover:bg-slate-900/30">
                          <div className="truncate max-w-[70%]">
                            <span className="text-slate-400 block truncate" title={item.originalUrl}>{item.originalUrl}</span>
                            <a href={item.shortUrl} target="_blank" rel="noopener noreferrer" className="text-brand-400 hover:underline font-semibold mt-0.5 inline-block">
                              /{item.shortCode}
                            </a>
                          </div>
                          <button
                            onClick={() => handleCopyLink(item.shortUrl, idx)}
                            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                          >
                            {copiedIndex === idx ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Failure Details */}
                {report.failures.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <XCircle className="h-4 w-4 text-rose-450" />
                      Failure Logs ({report.failureCount})
                    </h3>
                    <div className="max-h-60 overflow-y-auto border border-slate-900 rounded-xl divide-y divide-slate-900">
                      {report.failures.map((item, idx) => (
                        <div key={idx} className="p-3 bg-slate-900/10 text-xs flex justify-between items-start gap-3">
                          <div className="truncate flex-1">
                            <span className="text-slate-450 block truncate font-medium" title={item.originalUrl}>{item.originalUrl || 'Empty Row'}</span>
                            {item.customAlias && <span className="text-[10px] text-slate-500 font-mono">Alias: /{item.customAlias}</span>}
                          </div>
                          <span className="text-[10px] font-semibold text-rose-350 bg-rose-500/10 px-2 py-0.5 rounded flex items-center gap-1 border border-rose-500/20">
                            <AlertCircle className="h-3 w-3" />
                            {item.error}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};

export default BulkUploadPage;
