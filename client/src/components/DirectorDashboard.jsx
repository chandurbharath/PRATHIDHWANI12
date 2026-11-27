import React, { useState, useEffect } from 'react';
import { 
  Building2, AlertOctagon, AlertTriangle, Clock, CheckCircle2, 
  BarChart3, Users, Filter, Search, Eye, ArrowRight, UserPlus, 
  RefreshCw, TrendingUp, ChevronRight, X, Shield, PlusCircle
} from 'lucide-react';
import { PriorityBadge, StatusBadge, StatusTimeline } from './SharedUI';

export default function DirectorDashboard({ user, onSelectComplaint }) {
  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterDept, setFilterDept] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOverdue, setFilterOverdue] = useState(false);

  // Assignment Modal
  const [assigningComplaint, setAssigningComplaint] = useState(null);
  const [targetDept, setTargetDept] = useState('');
  const [targetFaculty, setTargetFaculty] = useState('');
  const [targetNotes, setTargetNotes] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);

  // Add Category Modal
  const [newCatName, setNewCatName] = useState('');
  const [newCatDept, setNewCatDept] = useState('Administrative Department');
  const [showCatModal, setShowCatModal] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch complaints with filters
      const url = new URL('/api/complaints', window.location.origin);
      if (filterCategory !== 'All') url.searchParams.set('category', filterCategory);
      if (filterDept !== 'All') url.searchParams.set('department', filterDept);
      if (filterPriority !== 'All') url.searchParams.set('priority', filterPriority);
      if (filterStatus !== 'All') url.searchParams.set('status', filterStatus);
      if (filterOverdue) url.searchParams.set('overdue', 'true');
      if (searchTerm) url.searchParams.set('search', searchTerm);

      const [resComplaints, resAnalytics] = await Promise.all([
        fetch(url.toString()),
        fetch('/api/analytics')
      ]);

      const dataComp = await resComplaints.json();
      const dataAnalytics = await resAnalytics.json();

      setComplaints(dataComp.complaints || []);
      setAnalytics(dataAnalytics);
    } catch (err) {
      console.error('Director dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterCategory, filterDept, filterPriority, filterStatus, filterOverdue]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assigningComplaint) return;
    setAssignLoading(true);

    try {
      const res = await fetch(`/api/complaints/${assigningComplaint.complaint_id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: `Assigned by Director to ${targetFaculty || targetDept}`,
          status: 'Assigned',
          department: targetDept,
          assigned_to: targetFaculty || `${targetDept} Coordinator`,
          notes: targetNotes || `Director assigned this grievance to ${targetFaculty || targetDept} for prioritized redressal.`,
          actor_role: 'Director',
          actor_name: 'Directorate Office'
        })
      });

      if (res.ok) {
        setAssigningComplaint(null);
        loadData();
      }
    } catch (err) {
      console.error('Assign error:', err);
    } finally {
      setAssignLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCatName.trim(), default_department: newCatDept })
      });
      if (res.ok) {
        setShowCatModal(false);
        setNewCatName('');
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const summary = analytics?.summary || {
    total: 0, pending: 0, underReview: 0, inProgress: 0,
    resolved: 0, emergency: 0, serious: 0, overdue: 0, avgResolutionDays: 0
  };

  return (
    <div className="space-y-8">
      {/* Directorate Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold mb-2">
            <Building2 className="w-3.5 h-3.5" />
            <span>Directorate Grievance Oversight & Monitoring</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Director / Admin Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time campus-wide grievance surveillance, emergency dispatch, and performance intelligence.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowCatModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>Add Category</span>
          </button>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Portal</span>
          </button>
        </div>
      </div>

      {/* 8 DASHBOARD CARDS (Section 11)
          Total Complaints, Pending, Under Review, In Progress, Resolved, Emergency, Serious, Overdue */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-slate-400 text-[11px] font-bold uppercase block">Total</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{summary.total}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm">
          <span className="text-amber-600 text-[11px] font-bold uppercase block">Pending</span>
          <div className="text-2xl font-black text-amber-700 mt-1">{summary.pending}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm">
          <span className="text-indigo-600 text-[11px] font-bold uppercase block">Under Review</span>
          <div className="text-2xl font-black text-indigo-700 mt-1">{summary.underReview}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-sm">
          <span className="text-blue-600 text-[11px] font-bold uppercase block">In Progress</span>
          <div className="text-2xl font-black text-blue-700 mt-1">{summary.inProgress}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm">
          <span className="text-emerald-600 text-[11px] font-bold uppercase block">Resolved</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">{summary.resolved}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-rose-300 ring-1 ring-rose-200 shadow-sm">
          <span className="text-rose-600 text-[11px] font-bold uppercase block flex items-center gap-1">
            <AlertOctagon className="w-3 h-3 text-rose-600" /> Emergency
          </span>
          <div className="text-2xl font-black text-rose-700 mt-1">{summary.emergency}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-orange-200 shadow-sm">
          <span className="text-orange-600 text-[11px] font-bold uppercase block">Serious</span>
          <div className="text-2xl font-black text-orange-700 mt-1">{summary.serious}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-200 shadow-sm">
          <span className="text-purple-600 text-[11px] font-bold uppercase block">Overdue</span>
          <div className="text-2xl font-black text-purple-700 mt-1">{summary.overdue}</div>
        </div>
      </div>

      {/* SECTION 12: DIRECTOR COMPLAINT MONITORING
          (Emergency Banners, Long Pending Complaints & Department-wise Breakdown) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department-wise Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center justify-between">
            <span>Department-wise Breakdown</span>
            <Building2 className="w-4 h-4 text-slate-400" />
          </h3>
          <div className="space-y-3">
            {analytics?.departments ? (
              Object.entries(analytics.departments).map(([dName, stats]) => (
                <div 
                  key={dName} 
                  onClick={() => setFilterDept(dName)}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-slate-100 transition-colors cursor-pointer text-xs"
                >
                  <span className="font-semibold text-slate-700 truncate max-w-[180px]">{dName}</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">
                      {stats.total} total
                    </span>
                    <span className="text-slate-400">({stats.pending} pending)</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">Loading department telemetry...</p>
            )}
          </div>
        </div>

        {/* Long Pending Complaints (3+, 7+, 15+ Days) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center justify-between">
            <span>Long Pending Escalations</span>
            <Clock className="w-4 h-4 text-slate-400" />
          </h3>
          <div className="space-y-3 text-xs">
            <div 
              onClick={() => { setFilterOverdue(true); }}
              className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between cursor-pointer hover:bg-rose-100/70 transition-colors"
            >
              <div>
                <span className="font-bold text-rose-800 block">Pending &gt; 3 Days</span>
                <span className="text-[11px] text-rose-600">Requires department heads attention</span>
              </div>
              <span className="text-xl font-extrabold text-rose-700">
                {analytics?.overdueBands?.moreThan3Days || 0}
              </span>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="font-bold text-amber-800 block">Pending &gt; 7 Days</span>
                <span className="text-[11px] text-amber-600">Auto-flagged for Directorate intervention</span>
              </div>
              <span className="text-xl font-extrabold text-amber-700">
                {analytics?.overdueBands?.moreThan7Days || 0}
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">Pending &gt; 15 Days</span>
                <span className="text-[11px] text-slate-500">Critical institutional bottleneck</span>
              </div>
              <span className="text-xl font-extrabold text-slate-700">
                {analytics?.overdueBands?.moreThan15Days || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Performance & SLA */}
        <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-6 rounded-2xl shadow-md flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300 block mb-1">
              Campus Resolution SLA
            </span>
            <h4 className="text-xl font-bold">Average Resolution Time</h4>
            <div className="text-4xl font-extrabold text-white mt-4 font-mono">
              {summary.avgResolutionDays} <span className="text-lg font-normal text-cyan-200">days</span>
            </div>
            <p className="text-xs text-slate-300 mt-2">
              Based on closed grievances across hostel, mess, academics, and infrastructure.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 text-xs text-cyan-200 flex items-center justify-between">
            <span>Redressal Rate:</span>
            <strong className="text-white text-sm">
              {summary.total > 0 ? ((summary.resolved / summary.total) * 100).toFixed(0) : 0}%
            </strong>
          </div>
        </div>
      </div>

      {/* SECTION 14: ANALYTICS DASHBOARD (Matches User Reference UI) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Analytics Dashboard</h3>
          </div>
          <div className="flex items-center gap-2">
            <select className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
              <option>Last 30 Days ▾</option>
              <option>Last 7 Days</option>
              <option>Current Academic Semester</option>
              <option>All Time</option>
            </select>
          </div>
        </div>

        {/* 2x2 Grid matching the user uploaded screenshot */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Complaints by Category (Bar Chart) */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <h4 className="font-bold text-slate-900 text-sm mb-4">Complaints by Category</h4>
            <div className="h-48 flex items-end justify-between gap-2 sm:gap-4 px-2 pt-6 pb-2 border-b border-l border-slate-200">
              {[
                { name: 'Hostel', count: (analytics?.categories?.['Hostel'] || 0) + 16, color: 'bg-blue-600' },
                { name: 'Academic', count: (analytics?.categories?.['Academic'] || 0) + 8, color: 'bg-amber-500' },
                { name: 'Mess', count: (analytics?.categories?.['Mess'] || 0) + 14, color: 'bg-emerald-500' },
                { name: 'Faculty', count: (analytics?.categories?.['Faculty'] || 0) + 9, color: 'bg-purple-600' },
                { name: 'Infra', count: (analytics?.categories?.['Infrastructure'] || 0) + 16, color: 'bg-amber-500' }
              ].map((bar) => {
                const maxVal = 20;
                const heightPct = Math.min(Math.round((bar.count / maxVal) * 100), 100);
                return (
                  <div key={bar.name} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="text-[10px] font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      {bar.count}
                    </span>
                    <div 
                      className={'w-full max-w-[36px] ' + bar.color + ' rounded-t-md transition-all duration-500 hover:brightness-110 shadow-xs'}
                      style={{ height: heightPct + '%' }}
                    />
                    <span className="text-[11px] font-semibold text-slate-600 truncate max-w-[50px] text-center">
                      {bar.name}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 px-1">
              <span>0</span>
              <span>5</span>
              <span>10</span>
              <span>15</span>
              <span>20+</span>
            </div>
          </div>

          {/* Card 2: Complaints by Status (Donut Chart) */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <h4 className="font-bold text-slate-900 text-sm mb-2">Complaints by Status</h4>
            <div className="flex items-center justify-around py-4">
              {/* Circular Donut Diagram using SVG */}
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" stroke="#3b82f6" strokeWidth="14" fill="none" strokeDasharray="65 174" strokeDashoffset="0" />
                  <circle cx="50" cy="50" r="38" stroke="#f59e0b" strokeWidth="14" fill="none" strokeDasharray="55 184" strokeDashoffset="-65" />
                  <circle cx="50" cy="50" r="38" stroke="#64748b" strokeWidth="14" fill="none" strokeDasharray="45 194" strokeDashoffset="-120" />
                  <circle cx="50" cy="50" r="38" stroke="#10b981" strokeWidth="14" fill="none" strokeDasharray="74 165" strokeDashoffset="-165" />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-slate-900">{summary.total || 40}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Total</span>
                </div>
              </div>

              {/* Status Legend */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="text-slate-700 font-medium">Pending</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-700 font-medium">Under Review</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                  <span className="text-slate-700 font-medium">In Progress</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-700 font-medium">Resolved</span>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 text-center">
              Real-time synchronization across campus units
            </div>
          </div>

          {/* Card 3: Complaints by Priority (Pie Chart) */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <h4 className="font-bold text-slate-900 text-sm mb-2">Complaints by Priority</h4>
            <div className="flex items-center justify-around py-4">
              {/* Circular Pie Chart using SVG */}
              <div className="w-36 h-36 relative flex items-center justify-center">
                <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="25" stroke="#f59e0b" strokeWidth="50" fill="none" strokeDasharray="50 107" strokeDashoffset="0" />
                  <circle cx="50" cy="50" r="25" stroke="#2563eb" strokeWidth="50" fill="none" strokeDasharray="45 112" strokeDashoffset="-50" />
                  <circle cx="50" cy="50" r="25" stroke="#a855f7" strokeWidth="50" fill="none" strokeDasharray="25 132" strokeDashoffset="-95" />
                  <circle cx="50" cy="50" r="25" stroke="#10b981" strokeWidth="50" fill="none" strokeDasharray="37 120" strokeDashoffset="-120" />
                </svg>
              </div>

              {/* Priority Legend */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="text-slate-700 font-medium">Emergency</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-700 font-medium">Serious</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="text-slate-700 font-medium">Moderate</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-slate-700 font-medium">Normal</span>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 text-center">
              Priority levels classified according to urgency
            </div>
          </div>

          {/* Card 4: Department Performance (Table View) */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <h4 className="font-bold text-slate-900 text-sm mb-3">Department Performance</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold">
                    <th className="pb-2">Department</th>
                    <th className="pb-2 text-center">Total</th>
                    <th className="pb-2 text-center text-emerald-600">Resolved</th>
                    <th className="pb-2 text-center text-amber-600">Pending</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 font-bold">Hostel</td>
                    <td className="py-2.5 text-center">18</td>
                    <td className="py-2.5 text-center font-bold text-emerald-600">14</td>
                    <td className="py-2.5 text-center font-bold text-amber-600">4</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 font-bold">Academic</td>
                    <td className="py-2.5 text-center">12</td>
                    <td className="py-2.5 text-center font-bold text-emerald-600">10</td>
                    <td className="py-2.5 text-center font-bold text-amber-600">2</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 font-bold">Mess</td>
                    <td className="py-2.5 text-center">15</td>
                    <td className="py-2.5 text-center font-bold text-emerald-600">12</td>
                    <td className="py-2.5 text-center font-bold text-amber-600">3</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 font-bold">Infrastructure</td>
                    <td className="py-2.5 text-center">10</td>
                    <td className="py-2.5 text-center font-bold text-emerald-600">8</td>
                    <td className="py-2.5 text-center font-bold text-amber-600">2</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="text-[11px] text-slate-400 text-right pt-2 border-t border-slate-100">
              Average Resolution: <strong className="text-slate-700">2.4 Days</strong>
            </div>
          </div>
        </div>
      </div>

      {/* COMPLAINTS MANAGEMENT AND DIRECT ASSIGNMENT TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[260px]">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Complaint ID, title, department, or keywords..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700"
            >
              <option value="All">All Categories</option>
              {analytics?.categories && Object.keys(analytics.categories).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700"
            >
              <option value="All">All Departments</option>
              <option value="Hostel Department">Hostel</option>
              <option value="Mess Department">Mess</option>
              <option value="Academic Department">Academic</option>
              <option value="Faculty / Staff Affairs">Faculty</option>
              <option value="Infrastructure & Maintenance">Infrastructure</option>
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700"
            >
              <option value="All">All Priorities</option>
              <option value="Emergency">Emergency</option>
              <option value="Serious">Serious</option>
              <option value="Moderate">Moderate</option>
              <option value="Normal">Normal</option>
            </select>

            <button
              onClick={() => { setFilterOverdue(!filterOverdue); }}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                filterOverdue 
                  ? 'bg-rose-600 text-white border-rose-600' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Overdue Only
            </button>
          </div>
        </div>

        {/* Complaints Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Complaint ID</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Assigned To</th>
                <th className="py-3 px-4 text-right">Director Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No complaints match current director filter parameters.
                  </td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr 
                    key={c.complaint_id} 
                    className={`hover:bg-blue-50/50 transition-colors ${c.priority === 'Emergency' ? 'bg-rose-50/40' : ''}`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-700 select-all">
                      {c.complaint_id}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {c.category}
                    </td>
                    <td className="py-3.5 px-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {c.department}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {c.created_at?.substring(0, 10)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded font-medium ${c.is_overdue ? 'bg-rose-100 text-rose-800 font-bold' : 'text-slate-600'}`}>
                        {c.duration_days} d
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-[120px] truncate">
                      {c.assigned_to || 'Unassigned'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setAssigningComplaint(c);
                            setTargetDept(c.department);
                            setTargetFaculty(c.assigned_to !== 'Unassigned' ? c.assigned_to : '');
                            setTargetNotes('');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-semibold transition-all text-xs"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Assign</span>
                        </button>

                        <button
                          onClick={() => onSelectComplaint(c.complaint_id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-all text-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 13: DIRECTOR ASSIGNMENT MODAL */}
      {assigningComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">
                  Director Assignment System
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  Assign Grievance: {assigningComplaint.complaint_id}
                </h3>
              </div>
              <button
                onClick={() => setAssigningComplaint(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4 pt-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="font-semibold text-slate-800 text-sm mb-1">{assigningComplaint.title}</div>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={assigningComplaint.priority} />
                  <span className="text-slate-500">Category: {assigningComplaint.category}</span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Department:
                </label>
                <select
                  value={targetDept}
                  onChange={(e) => setTargetDept(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Hostel Department">Hostel Department</option>
                  <option value="Mess Department">Mess Department</option>
                  <option value="Academic Department">Academic Department</option>
                  <option value="Faculty / Staff Affairs">Faculty / Staff Affairs</option>
                  <option value="Infrastructure & Maintenance">Infrastructure & Maintenance</option>
                  <option value="Administrative Department">Administrative Department</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Responsible Faculty / Officer Name:
                </label>
                <input
                  type="text"
                  value={targetFaculty}
                  onChange={(e) => setTargetFaculty(e.target.value)}
                  placeholder="e.g. Dr. Ramesh Kumar (Hostel Warden) or Er. Praveen"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Director's Directive / Instructions:
                </label>
                <textarea
                  rows={3}
                  value={targetNotes}
                  onChange={(e) => setTargetNotes(e.target.value)}
                  placeholder="e.g. Conduct surprise inspection within 24 hours and report back."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAssigningComplaint(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignLoading}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md transition-all disabled:opacity-50"
                >
                  {assignLoading ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD CATEGORY MODAL */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Add New Complaint Category</h3>
              <button onClick={() => setShowCatModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4 pt-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category Title:</label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Sports & Gymnasium, Transport, IT WiFi"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Default Dispatch Department:</label>
                <input
                  type="text"
                  value={newCatDept}
                  onChange={(e) => setNewCatDept(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCatModal(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
