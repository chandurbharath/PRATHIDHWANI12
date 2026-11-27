import React, { useState, useEffect } from 'react';
import {
  Search, Shield, AlertCircle, FileText, Calendar,
  MapPin, Clock, Building, Paperclip, ChevronRight, CheckCircle2,
  Printer, ArrowLeft, RefreshCw, Check, X
} from 'lucide-react';
import { PriorityBadge, StatusBadge } from './SharedUI';

export default function TrackComplaint({ initialId = '', onBack }) {
  const [complaintId, setComplaintId] = useState(initialId);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Clean Modal for Resolution (No alert/prompt)
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolveActionText, setResolveActionText] = useState('');
  const [resolveOfficer, setResolveOfficer] = useState('');
  const [resolveLoading, setResolveLoading] = useState(false);

  useEffect(() => {
    if (initialId) {
      setComplaintId(initialId);
      fetchComplaint(initialId);
    }
  }, [initialId]);

  const fetchComplaint = async (idToTrack) => {
    const targetId = (idToTrack || complaintId).trim();
    if (!targetId) {
      setError('Please enter a valid Complaint ID.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/complaints/track/${encodeURIComponent(targetId)}`);
      const result = await res.json();

      if (!res.ok) {
        setError(result.error || `No record found for Complaint ID: ${targetId}`);
        setData(null);
      } else {
        setData(result);
        setResolveOfficer(result.complaint.assigned_to && result.complaint.assigned_to !== 'Unassigned' ? result.complaint.assigned_to : 'Forwarded Personnel / Officer');
      }
    } catch (err) {
      setError('Failed to reach tracking server. Please check connection.');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchComplaint();
  };

  const handleConfirmResolve = async (e) => {
    e.preventDefault();
    if (!resolveActionText.trim()) return;
    setResolveLoading(true);

    try {
      const res = await fetch(`/api/complaints/${data.complaint.complaint_id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: `Issue Resolved & Verified by Assigned Personnel: ${resolveOfficer}`,
          status: 'Resolved',
          notes: `WORK COMPLETED: ${resolveActionText.trim()}`,
          actor_role: resolveOfficer,
          actor_name: resolveOfficer
        })
      });

      if (res.ok) {
        setShowResolveModal(false);
        setResolveActionText('');
        fetchComplaint(data.complaint.complaint_id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResolveLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header with Search Box matching Reference UI */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Track Complaint</h2>
          </div>
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </button>
          )}
        </div>

        <form onSubmit={handleSearch} className="max-w-xl">
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Enter Complaint ID</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              placeholder="e.g. PRD-2026-000124"
              required
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono uppercase bg-slate-50/50"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-[#0b63d6] hover:bg-[#0852b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all shrink-0"
            >
              {loading ? 'Tracking...' : 'Track'}
            </button>
          </div>
        </form>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
            {error}
          </div>
        )}
      </div>

      {/* TRACKING RESULTS VIEW: EXACT MATCH TO REFERENCE TWO-COLUMN CARD */}
      {data && data.complaint && (
        <div className="space-y-6 animate-fadeIn">
          {/* Main Info Card */}
          <div className={`rounded-3xl p-6 sm:p-8 border shadow-sm transition-all ${data.complaint.status === 'Resolved'
            ? 'bg-gradient-to-b from-emerald-50/80 via-white to-white border-emerald-400 ring-2 ring-emerald-400/20 shadow-emerald-600/10'
            : 'bg-white border-slate-200'
            }`}>
            {data.complaint.status === 'Resolved' && (
              <div className="mb-6 p-4 bg-emerald-600 text-white rounded-2xl flex items-center justify-between shadow-md shadow-emerald-600/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <CheckCircle2 className="w-6 h-6 text-emerald-100" />
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold uppercase tracking-wider">
                      ✓ Status: Fully Resolved
                    </h4>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      This grievance has been inspected and rectified by <strong>{data.complaint.assigned_to}</strong>.
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-white text-emerald-800 font-extrabold text-xs shadow">
                  Case Closed
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  <span className="font-mono text-xl sm:text-2xl font-extrabold text-rgukt-800">
                    {data.complaint.complaint_id}
                  </span>
                  <PriorityBadge priority={data.complaint.priority} />
                  <StatusBadge status={data.complaint.status} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1">
                <span className="text-slate-500">Days Pending</span>
                <span className="col-span-2 font-semibold text-slate-800">: {data.complaint.days_pending} days</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1">
                <span className="text-slate-500">Latest Update</span>
                <span className="col-span-2 font-semibold text-slate-800">
                  : {data.complaint.resolution_summary || (data.timeline && data.timeline.length > 0 ? data.timeline[data.timeline.length - 1].notes : 'Complaint forwarded to department.')}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1">
                <span className="text-slate-500">Assigned Person</span>
                <span className="col-span-2 font-bold text-blue-700">
                  : {data.complaint.assigned_to || 'Unassigned'}
                </span>
              </div>
            </div>
          </div>

          {/* Forwarded Officer One-Click Inline Resolve Section */}
          {data.complaint.status !== 'Resolved' && (
            <div className="mt-4 p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-bold text-emerald-950 block">Are you the forwarded officer ({data.complaint.assigned_to || 'Assigned Person'})?</span>
                <span className="text-emerald-800 text-[11px]">Completed the repair or inspection? You can mark this issue resolved now.</span>
              </div>
              <button
                type="button"
                onClick={() => setShowResolveModal(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-all shrink-0"
              >
                Resolve Complaint
              </button>
            </div>
          )}

          {/* Chronological Lifecycle Timeline (Exact match to Reference Bottom Right) */}
          {data.timeline && data.timeline.length > 0 && (
            <div className="pt-6 border-t border-slate-100">
              <h4 className="font-bold text-base text-slate-900 mb-4">Complaint Timeline</h4>
              <div className="space-y-4">
                {data.timeline.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-white ${item.status === 'Resolved' ? 'bg-emerald-600 shadow' : 'bg-emerald-500'
                      }`}>
                      ✓
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800">
                        {item.created_at?.substring(0, 10)} – {item.action}
                      </div>
                      {item.notes && (
                        <p className="text-slate-500 text-[11px] mt-0.5">"{item.notes}"</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* RESOLVE INLINE MODAL (Replaces intrusive window.prompt) */}
      {showResolveModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Mark Complaint as Resolved</h3>
              <button onClick={() => setShowResolveModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmResolve} className="space-y-4 pt-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Resolving Officer Name / Title:</label>
                <input
                  type="text"
                  value={resolveOfficer}
                  onChange={(e) => setResolveOfficer(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Work / Repair Action Taken *</label>
                <textarea
                  rows={3}
                  value={resolveActionText}
                  onChange={(e) => setResolveActionText(e.target.value)}
                  placeholder="e.g. Inspected room electrical fixture, repaired wiring and verified safety."
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowResolveModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resolveLoading}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all disabled:opacity-50"
                >
                  {resolveLoading ? 'Saving...' : 'Confirm Resolution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
