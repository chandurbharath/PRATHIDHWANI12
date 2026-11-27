import React, { useState, useEffect } from 'react';
import { Clock, Search, ExternalLink, ArrowRight, Trash2, ArrowLeft } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './SharedUI';

export default function ComplaintHistory({ onTrackComplaint, onBack }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('prathidhwani_history') || '[]');
    setHistory(saved);
  }, []);

  const clearHistory = () => {
    if (confirm('Clear local history of Complaint IDs from this device? (This will not delete the complaints on the server)')) {
      localStorage.removeItem('prathidhwani_history');
      setHistory([]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <h2 className="text-2xl font-bold text-slate-900">Your Complaint History</h2>
          <p className="text-xs text-slate-500 mt-1">
            Locally remembered Complaint IDs on this browser session for quick status checks.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Local History</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {history.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Clock className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700 text-sm">No saved complaint history found.</p>
            <p className="text-xs text-slate-400 mt-1">When you submit an anonymous grievance, its ID will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div 
                key={item.complaint_id}
                className="p-5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-mono text-base font-extrabold text-blue-700">
                      {item.complaint_id}
                    </span>
                    <PriorityBadge priority={item.priority} />
                    <StatusBadge status={item.status} />
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                  <span className="text-slate-400 text-[11px] mt-0.5 block">
                    Category: {item.category} • Submitted: {item.created_at}
                  </span>
                </div>

                <button
                  onClick={() => onTrackComplaint(item.complaint_id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-sm shrink-0"
                >
                  <span>Track Status</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
