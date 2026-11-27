import React, { useState, useEffect } from 'react';
import { 
  Building, CheckCircle2, Clock, AlertTriangle, AlertOctagon, 
  Search, Filter, ChevronRight, Eye, RefreshCw, MessageSquare, 
  UserCheck, Shield, ExternalLink, X, ArrowUpDown, Send, Mail,
  UserPlus, CheckCircle, Wrench, Hammer, Award, GraduationCap, Phone, Check
} from 'lucide-react';
import { PriorityBadge, StatusBadge, StatusTimeline } from './SharedUI';

export default function FacultyDashboard({ user, onSelectComplaint }) {
  const [complaints, setComplaints] = useState([]);
  const [personnelList, setPersonnelList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    newCount: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    overdue: 0
  });

  const [loading, setLoading] = useState(true);
  const [filterDept, setFilterDept] = useState(user?.department || 'All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected complaint modal for viewing details and taking actions
  const [selectedItem, setSelectedItem] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionStatus, setActionStatus] = useState('Action in Progress');
  const [actionNotes, setActionNotes] = useState('');
  const [assignedFaculty, setAssignedFaculty] = useState('');
  const [assignedEmail, setAssignedEmail] = useState('');
  const [selectedStaffRole, setSelectedStaffRole] = useState('');
  const [forwardSuccess, setForwardSuccess] = useState('');

  // Forwarded Person Quick-Resolve State
  const [resolverRole, setResolverRole] = useState('');
  const [resolutionSummaryText, setResolutionSummaryText] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const url = new URL('/api/complaints', window.location.origin);
      if (filterDept !== 'All') url.searchParams.set('department', filterDept);
      if (filterStatus !== 'All') url.searchParams.set('status', filterStatus);
      if (filterPriority !== 'All') url.searchParams.set('priority', filterPriority);
      if (searchTerm) url.searchParams.set('search', searchTerm);

      const [resComplaints, resMeta] = await Promise.all([
        fetch(url.toString()),
        fetch('/api/metadata')
      ]);

      const data = await resComplaints.json();
      const meta = await resMeta.json();

      const list = data.complaints || [];
      setComplaints(list);
      if (meta.personnel) {
        setPersonnelList(meta.personnel);
      }

      setStats({
        total: list.length,
        newCount: list.filter(c => c.status === 'Submitted').length,
        pending: list.filter(c => c.status === 'Pending at Department' || c.status === 'Submitted').length,
        inProgress: list.filter(c => c.status === 'Action in Progress' || c.status === 'Under Review' || c.status === 'Assigned').length,
        resolved: list.filter(c => c.status === 'Resolved').length,
        overdue: list.filter(c => c.is_overdue).length
      });
    } catch (err) {
      console.error('Faculty load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterDept, filterStatus, filterPriority]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const openComplaintModal = async (id) => {
    try {
      setForwardSuccess('');
      const res = await fetch(`/api/complaints/track/${id}`);
      const data = await res.json();
      if (res.ok) {
        setSelectedItem(data);
        setActionStatus(data.complaint.status);
        setAssignedFaculty(data.complaint.assigned_to || user?.email || 'Assigned Faculty');
        setAssignedEmail(data.complaint.assigned_email || '');
        setSelectedStaffRole('');
        setActionNotes('');
        setResolverRole(data.complaint.assigned_to && data.complaint.assigned_to !== 'Unassigned' ? data.complaint.assigned_to : 'Forwarded Personnel / Officer');
        setResolutionSummaryText('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectStaff = (staff) => {
    setAssignedFaculty(`${staff.name} (${staff.designation})`);
    setAssignedEmail(staff.email);
    setSelectedStaffRole(staff.role_category);
    setActionStatus('Assigned');
    setActionNotes(`Forwarded by Hostel Warden to ${staff.designation} ${staff.name} <${staff.email}> for immediate on-ground resolution.`);
    setResolverRole(`${staff.name} (${staff.designation})`);
  };

  const handleExecuteAction = async (newActionType, overrideStatus, customNotes, customActor) => {
    if (!selectedItem) return;
    setActionLoading(true);
    setForwardSuccess('');

    try {
      const targetStatus = overrideStatus || actionStatus;
      const notesToSubmit = customNotes || actionNotes.trim() || `Official faculty update logged: ${newActionType}`;
      const actorLabel = customActor || (user?.role === 'faculty' && user?.department?.includes('Hostel') ? 'Hostel Warden' : 'Faculty / Warden');

      const res = await fetch(`/api/complaints/${selectedItem.complaint.complaint_id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: newActionType,
          status: targetStatus,
          assigned_to: assignedFaculty,
          assigned_email: assignedEmail,
          forward_to_role: selectedStaffRole,
          notes: notesToSubmit,
          actor_role: actorLabel,
          actor_name: user?.department || 'Warden Administration Desk'
        })
      });

      const result = await res.json();
      if (res.ok) {
        setForwardSuccess(result.message || 'Action executed and grievance updated successfully!');
        openComplaintModal(selectedItem.complaint.complaint_id);
        loadData();
      }
    } catch (err) {
      console.error('Action error:', err);
    } finally {
      setActionLoading(false);
    }
  };

  // Direct Resolution by Forwarded Person (Electrician, Carpenter, DSW, Dean, etc.)
  const handleResolveAsForwardedPerson = async (e) => {
    e.preventDefault();
    if (!resolutionSummaryText.trim()) {
      alert('Please provide the physical action or repair details taken to resolve this problem.');
      return;
    }

    const actionText = `Issue Resolved & Verified by Assigned Personnel: ${resolverRole}`;
    const fullNotes = `WORK COMPLETED: ${resolutionSummaryText.trim()}`;
    await handleExecuteAction(actionText, 'Resolved', fullNotes, resolverRole);
  };

  return (
    <div className="space-y-8">
      {/* Faculty Portal Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rgukt-50 border border-rgukt-200 text-rgukt-800 text-xs font-semibold mb-2">
            <Building className="w-3.5 h-3.5" />
            <span>Hostel Warden & Faculty Redressal Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Faculty Grievance Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Department: <strong className="text-slate-800">{filterDept}</strong> • Student anonymity strictly enforced
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 6 OVERVIEW CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-slate-400 text-xs font-medium block">Total Complaints</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm">
          <span className="text-amber-600 text-xs font-medium block">New Received</span>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{stats.newCount}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-indigo-200 shadow-sm">
          <span className="text-indigo-600 text-xs font-medium block">Pending Review</span>
          <div className="text-2xl font-extrabold text-indigo-700 mt-1">{stats.pending}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm">
          <span className="text-blue-600 text-xs font-medium block">In Progress</span>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{stats.inProgress}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm">
          <span className="text-emerald-600 text-xs font-medium block">Resolved</span>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{stats.resolved}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-sm">
          <span className="text-rose-600 text-xs font-medium block">Overdue (3+ Days)</span>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">{stats.overdue}</div>
        </div>
      </div>

      {/* SEARCH AND FILTERS BAR */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[240px] relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Complaint ID, title or keywords..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rgukt-700"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white"
            >
              <option value="All">All Departments</option>
              <option value="Hostel Department">Hostel Department</option>
              <option value="Mess Department">Mess Department</option>
              <option value="Academic Department">Academic Department</option>
              <option value="Faculty / Staff Affairs">Faculty / Staff Affairs</option>
              <option value="Infrastructure & Maintenance">Infrastructure</option>
              <option value="Administrative Department">Administrative</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Pending at Department">Pending at Department</option>
              <option value="Under Review">Under Review</option>
              <option value="Assigned">Assigned</option>
              <option value="Action in Progress">Action in Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected / Invalid">Rejected / Invalid</option>
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white"
            >
              <option value="All">All Priorities</option>
              <option value="Emergency">Emergency</option>
              <option value="Serious">Serious</option>
              <option value="Moderate">Moderate</option>
              <option value="Normal">Normal</option>
            </select>
          </div>
        </div>
      </div>

      {/* COMPLAINT TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Complaint ID</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Date Submitted</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Assigned / Forwarded Person</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No complaints match current filters.
                  </td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr 
                    key={c.complaint_id}
                    className={`hover:bg-rgukt-50/40 transition-colors ${c.priority === 'Emergency' ? 'bg-rose-50/30 font-medium' : ''}`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-rgukt-800 select-all">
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
                    <td className="py-3.5 px-4 text-slate-700 truncate max-w-[170px]" title={c.assigned_to}>
                      <span className="font-semibold text-rgukt-900">{c.assigned_to || 'Unassigned'}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openComplaintModal(c.complaint_id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rgukt-50 hover:bg-rgukt-800 text-rgukt-800 hover:text-white font-semibold transition-all border border-rgukt-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Forward / Resolve</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FACULTY / WARDEN FORWARDING & ACTION MODAL */}
      {selectedItem && selectedItem.complaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xl font-extrabold text-rgukt-800">
                    {selectedItem.complaint.complaint_id}
                  </span>
                  <PriorityBadge priority={selectedItem.complaint.priority} />
                  <StatusBadge status={selectedItem.complaint.status} />
                </div>
                <h3 className="text-xl font-bold text-slate-900">{selectedItem.complaint.title}</h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Success notification */}
            {forwardSuccess && (
              <div className="my-3 p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs flex items-center gap-2 shadow-sm">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">{forwardSuccess}</span>
              </div>
            )}

            {/* Metadata Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block">Category:</span>
                <strong>{selectedItem.complaint.category}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Current Department:</span>
                <strong>{selectedItem.complaint.department}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Forwarded Officer / Person:</span>
                <strong className="text-rgukt-800">{selectedItem.complaint.assigned_to || 'Unassigned'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Duration Pending:</span>
                <strong className="text-rgukt-800">{selectedItem.complaint.days_pending} days</strong>
              </div>
            </div>

            {/* Description & Evidence */}
            <div className="py-4 space-y-3">
              <div>
                <span className="text-xs font-semibold text-slate-400 block mb-1 uppercase">Student Grievance Description</span>
                <p className="text-xs sm:text-sm text-slate-800 bg-slate-50 p-4 rounded-xl border border-slate-100 whitespace-pre-wrap">
                  {selectedItem.complaint.description}
                </p>
              </div>

              {selectedItem.complaint.location && (
                <div className="text-xs text-slate-700 bg-amber-50/70 border border-amber-200 p-2.5 rounded-lg flex items-center gap-2">
                  <span>📍 Incident / Physical Location:</span>
                  <strong className="text-slate-900">{selectedItem.complaint.location}</strong>
                </div>
              )}

              {selectedItem.complaint.attachment_url && (
                <div className="pt-1">
                  <span className="text-xs font-semibold text-slate-400 block mb-1">Attached Evidence</span>
                  <a
                    href={selectedItem.complaint.attachment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rgukt-50 text-rgukt-800 text-xs font-semibold rounded-lg hover:bg-rgukt-100 border border-rgukt-200"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Evidence ({selectedItem.complaint.attachment_name || 'Attachment'})</span>
                  </a>
                </div>
              )}
            </div>

            {/* ============================================================== */}
            {/* 🌟 HIGHLIGHTED SECTION: RESOLVE COMPLAINT BY FORWARDED PERSON 🌟 */}
            {/* ============================================================== */}
            <div className="bg-emerald-50/90 border-2 border-emerald-400 p-5 rounded-2xl shadow-sm my-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-sm">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-950 uppercase tracking-wide">
                      Resolve Complaint (Forwarded Person / Respective Officer)
                    </h4>
                    <p className="text-[11px] text-emerald-800">
                      Enable the assigned person (Electrician, Carpenter, DSW, Dean, Warden) to mark this issue as <strong>Resolved</strong> once work is completed.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-200 text-emerald-900 border border-emerald-300">
                  Resolution Desk
                </span>
              </div>

              <form onSubmit={handleResolveAsForwardedPerson} className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                      Resolving Officer / Forwarded Person:
                    </label>
                    <input
                      type="text"
                      value={resolverRole}
                      onChange={(e) => setResolverRole(e.target.value)}
                      placeholder="e.g. Sri. K. Venkateswarlu (Head Electrician) or Carpenter / Warden"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                      Forwarded Personnel Email:
                    </label>
                    <input
                      type="email"
                      value={assignedEmail}
                      onChange={(e) => setAssignedEmail(e.target.value)}
                      placeholder="e.g. electrician.campus@rguktrkv.ac.in"
                      className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    Physical Action / Resolution Summary * (Will be shown to Student on Live Tracking):
                  </label>
                  <textarea
                    rows={2}
                    value={resolutionSummaryText}
                    onChange={(e) => setResolutionSummaryText(e.target.value)}
                    placeholder="e.g. 'Inspected room electrical socket and replaced faulty circuit breaker. Normal power supply restored and safety checked.'"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-emerald-700 italic">
                    ✓ Marks grievance status as <strong>Resolved</strong> and updates public lifecycle timeline.
                  </span>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>{actionLoading ? 'Closing...' : 'Mark Complaint as Resolved'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* WARDEN FORWARDING DIRECTORY SECTION */}
            <div className="bg-gradient-to-br from-slate-50 via-rgukt-50/30 to-amber-50/20 p-5 rounded-2xl border border-rgukt-200/80 my-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-rgukt-800 text-white rounded-lg">
                    <Send className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rgukt-900">
                      Warden Forwarding & Officer Dispatch System
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Forward grievance to electrician, carpenter, dean, or service staff with official email notice
                    </p>
                  </div>
                </div>
                <span className="text-[10px] bg-white border border-rgukt-200 text-rgukt-800 px-2 py-0.5 rounded-full font-semibold">
                  Official @rguktrkv.ac.in Directory
                </span>
              </div>

              {/* Quick Personnel Forwarding Badges */}
              <div>
                <span className="text-[11px] font-bold text-slate-600 block mb-2">
                  Select Respective Person to Forward:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {personnelList.map((p) => {
                    const isSelected = assignedEmail === p.email;
                    const getIcon = () => {
                      if (p.role_category === 'Electrician') return <Wrench className="w-3.5 h-3.5 text-amber-600" />;
                      if (p.role_category === 'Carpenter') return <Hammer className="w-3.5 h-3.5 text-orange-600" />;
                      if (p.role_category === 'Dean of Student Welfare') return <Award className="w-3.5 h-3.5 text-rgukt-700" />;
                      if (p.role_category === 'Dean of Academics') return <GraduationCap className="w-3.5 h-3.5 text-blue-700" />;
                      return <Building className="w-3.5 h-3.5 text-slate-600" />;
                    };

                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectStaff(p)}
                        className={`text-left p-2.5 rounded-xl border transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-rgukt-800 text-white border-rgukt-900 shadow-md ring-2 ring-rgukt-300'
                            : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          {getIcon()}
                          <span className={`text-[11px] font-bold truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                            {p.role_category}
                          </span>
                        </div>
                        <div className={`text-xs font-semibold truncate ${isSelected ? 'text-gold-200' : 'text-slate-800'}`}>
                          {p.name}
                        </div>
                        <div className={`text-[10px] truncate flex items-center gap-1 mt-1 ${isSelected ? 'text-slate-200' : 'text-slate-500 font-mono'}`}>
                          <Mail className="w-2.5 h-2.5" />
                          <span>{p.email}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Forwarding Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Forward to Officer / Person Name:
                  </label>
                  <input
                    type="text"
                    value={assignedFaculty}
                    onChange={(e) => {
                      setAssignedFaculty(e.target.value);
                      setResolverRole(e.target.value);
                    }}
                    placeholder="e.g. Sri. K. Venkateswarlu (Head Electrician)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-rgukt-700"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Official Institutional Email ID (@rguktrkv.ac.in):
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="email"
                      value={assignedEmail}
                      onChange={(e) => setAssignedEmail(e.target.value)}
                      placeholder="e.g. electrician.campus@rguktrkv.ac.in"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-rgukt-700 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* General Actions */}
              <div className="pt-2">
                <span className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                  Other Lifecycle Actions:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleExecuteAction('Forwarded to Respective Person with Official Email Notification', 'Assigned')}
                    className="px-3 py-1.5 bg-rgukt-800 hover:bg-rgukt-900 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1.5"
                  >
                    <Send className="w-3 h-3" />
                    <span>Forward to Person & Send Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExecuteAction('Complaint Accepted at Department', 'Under Review')}
                    className="px-3 py-1.5 bg-white border border-slate-300 hover:border-rgukt-500 text-xs font-semibold rounded-lg text-slate-700"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExecuteAction('On-ground Investigation Started', 'Action in Progress')}
                    className="px-3 py-1.5 bg-blue-50 border border-blue-200 hover:bg-blue-100 text-xs font-semibold rounded-lg text-blue-700"
                  >
                    Start Action
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExecuteAction('Complaint Rejected as Invalid', 'Rejected / Invalid')}
                    className="px-3 py-1.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-xs font-semibold rounded-lg text-rose-700"
                  >
                    Reject Complaint
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExecuteAction('Case Reopened for Further Verification', 'Reopened')}
                    className="px-3 py-1.5 bg-purple-50 border border-purple-200 hover:bg-purple-100 text-xs font-semibold rounded-lg text-purple-700"
                  >
                    Reopen Complaint
                  </button>
                </div>
              </div>

              {/* Progress Remarks Input */}
              <div className="space-y-2 pt-1">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Warden Official Directives & Email Remarks:
                </label>
                <textarea
                  rows={2}
                  value={actionNotes}
                  onChange={(e) => setActionNotes(e.target.value)}
                  placeholder="e.g. 'Forwarded to Electrician Sri. Venkateswarlu. Inspect circuit breaker in Omega Block and replace burnt socket by 5 PM.'"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-rgukt-700"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleExecuteAction(`Forwarded to ${assignedFaculty || 'Respective Person'}`, 'Assigned')}
                    className="px-5 py-2.5 bg-gradient-to-r from-rgukt-800 to-rgukt-900 hover:from-rgukt-700 hover:to-rgukt-800 text-white rounded-xl text-xs font-semibold transition-all shadow-md disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{actionLoading ? 'Dispatching...' : 'Dispatch & Post Official Update'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Visual Timeline in Modal */}
            <StatusTimeline 
              status={selectedItem.complaint.status} 
              timeline={selectedItem.timeline} 
              durationDays={selectedItem.complaint.days_pending} 
            />
          </div>
        </div>
      )}
    </div>
  );
}
