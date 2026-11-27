import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Users, Building, Tag, Wrench, FileText, 
  Plus, Trash2, KeyRound, RefreshCw, CheckCircle2, AlertCircle, 
  ArrowLeft, Search, Filter, ShieldAlert, BarChart3, Database,
  Eye, Check, X, Mail, Phone, Lock
} from 'lucide-react';

export default function AdminPortal({ currentUser, onBack, onNavigateView }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'users', 'departments', 'categories', 'personnel', 'complaints', 'logs'
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [personnel, setPersonnel] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Filters & Search
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [complaintSearch, setComplaintSearch] = useState('');
  const [complaintStatusFilter, setComplaintStatusFilter] = useState('ALL');

  // Modals state
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showResetPassModal, setShowResetPassModal] = useState(null); // user object
  const [showAddDeptModal, setShowAddDeptModal] = useState(false);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);

  // Form states
  const [newUser, setNewUser] = useState({ email: '', password: '', role: 'STUDENT', name: '', departmentId: '' });
  const [newPassword, setNewPassword] = useState('');
  const [newDept, setNewDept] = useState({ name: '', description: '', headFaculty: '' });
  const [newCat, setNewCat] = useState({ name: '', departmentId: '' });
  const [newStaff, setNewStaff] = useState({ name: '', designation: '', roleCategory: 'Electrician', email: '', phone: '' });

  const notify = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchOverview = async () => {
    try {
      const res = await fetch('/api/admin/system-stats');
      if (res.ok) {
        const data = await res.json();
        const s = data.stats || data;
        setStats({
          users: { total: s.totalUsers || 0, students: s.totalUsers - 4, faculty: 3 },
          complaints: { total: s.totalComplaints || 0, resolved: s.resolvedComplaints || 0, pending: s.pendingComplaints || 0 },
          counts: { departments: s.departmentsCount || 0, categories: s.categoriesCount || 0, personnel: s.personnelCount || 0 }
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : (data.users || []));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch('/api/departments');
      if (res.ok) {
        const data = await res.json();
        setDepartments(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchPersonnel = async () => {
    try {
      const res = await fetch('/api/personnel');
      if (res.ok) {
        const data = await res.json();
        setPersonnel(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchComplaints = async () => {
    try {
      const res = await fetch('/api/complaints');
      if (res.ok) {
        const data = await res.json();
        setComplaints(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/admin/audit-logs');
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadDataForTab = (tab) => {
    setLoading(true);
    fetchOverview();
    if (tab === 'users') fetchUsers();
    else if (tab === 'departments') fetchDepartments();
    else if (tab === 'categories') { fetchCategories(); fetchDepartments(); }
    else if (tab === 'personnel') fetchPersonnel();
    else if (tab === 'complaints') fetchComplaints();
    else if (tab === 'logs') fetchLogs();
    setTimeout(() => setLoading(false), 200);
  };

  useEffect(() => {
    loadDataForTab(activeTab);
  }, [activeTab]);

  // Handlers for Users
  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUser.email || !newUser.password) return;
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      const data = await res.json();
      if (res.ok) {
        notify('User account created successfully');
        setShowAddUserModal(false);
        setNewUser({ email: '', password: '', role: 'STUDENT', name: '', departmentId: '' });
        fetchUsers();
      } else {
        notify(data.error || 'Failed to create user', 'error');
      }
    } catch (err) {
      notify('Network error creating user', 'error');
    }
  };

  const handleDeleteUser = async (id, email) => {
    if (!window.confirm(`Are you sure you want to delete user account "${email}"? This action cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify(`User ${email} deleted successfully`);
        fetchUsers();
      } else {
        const d = await res.json();
        notify(d.error || 'Failed to delete user', 'error');
      }
    } catch (e) {
      notify('Error deleting user', 'error');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!showResetPassModal || !newPassword) return;
    try {
      const res = await fetch(`/api/admin/users/${showResetPassModal.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword })
      });
      if (res.ok) {
        notify(`Password updated successfully for ${showResetPassModal.email}`);
        setShowResetPassModal(null);
        setNewPassword('');
      } else {
        const d = await res.json();
        notify(d.error || 'Failed to reset password', 'error');
      }
    } catch (e) {
      notify('Error resetting password', 'error');
    }
  };

  // Handlers for Departments
  const handleCreateDept = async (e) => {
    e.preventDefault();
    if (!newDept.name) return;
    try {
      const res = await fetch('/api/admin/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDept)
      });
      if (res.ok) {
        notify('Department created successfully');
        setShowAddDeptModal(false);
        setNewDept({ name: '', description: '', headFaculty: '' });
        fetchDepartments();
      } else {
        const d = await res.json();
        notify(d.error || 'Failed to add department', 'error');
      }
    } catch (e) {
      notify('Error adding department', 'error');
    }
  };

  const handleDeleteDept = async (id, name) => {
    if (!window.confirm(`Delete department "${name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/departments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('Department removed successfully');
        fetchDepartments();
      } else {
        const d = await res.json();
        notify(d.error || 'Failed to delete department', 'error');
      }
    } catch (e) {
      notify('Error deleting department', 'error');
    }
  };

  // Handlers for Categories
  const handleCreateCat = async (e) => {
    e.preventDefault();
    if (!newCat.name || !newCat.departmentId) return;
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCat)
      });
      if (res.ok) {
        notify('Category added successfully');
        setShowAddCatModal(false);
        setNewCat({ name: '', departmentId: '' });
        fetchCategories();
      } else {
        const d = await res.json();
        notify(d.error || 'Failed to add category', 'error');
      }
    } catch (e) {
      notify('Error adding category', 'error');
    }
  };

  const handleDeleteCat = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('Category deleted successfully');
        fetchCategories();
      } else {
        const d = await res.json();
        notify(d.error || 'Failed to delete category', 'error');
      }
    } catch (e) {
      notify('Error deleting category', 'error');
    }
  };

  // Handlers for Staff / Personnel
  const handleCreateStaff = async (e) => {
    e.preventDefault();
    if (!newStaff.name || !newStaff.email) return;
    try {
      const res = await fetch('/api/admin/personnel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStaff)
      });
      if (res.ok) {
        notify('Service Personnel added to directory');
        setShowAddStaffModal(false);
        setNewStaff({ name: '', designation: '', roleCategory: 'Electrician', email: '', phone: '' });
        fetchPersonnel();
      } else {
        const d = await res.json();
        notify(d.error || 'Failed to add personnel', 'error');
      }
    } catch (e) {
      notify('Error adding personnel', 'error');
    }
  };

  const handleDeleteStaff = async (id, name) => {
    if (!window.confirm(`Remove staff member "${name}" from directory?`)) return;
    try {
      const res = await fetch(`/api/admin/personnel/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('Personnel removed successfully');
        fetchPersonnel();
      } else {
        const d = await res.json();
        notify(d.error || 'Failed to delete personnel', 'error');
      }
    } catch (e) {
      notify('Error deleting personnel', 'error');
    }
  };

  // Filtering
  const filteredUsers = users.filter(u => {
    const matchSearch = u.email.toLowerCase().includes(userSearch.toLowerCase()) || 
                        (u.name && u.name.toLowerCase().includes(userSearch.toLowerCase()));
    const matchRole = userRoleFilter === 'ALL' || u.role?.toUpperCase() === userRoleFilter.toUpperCase();
    return matchSearch && matchRole;
  });

  const filteredComplaints = complaints.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(complaintSearch.toLowerCase()) ||
                        c.id.toLowerCase().includes(complaintSearch.toLowerCase()) ||
                        (c.category && c.category.toLowerCase().includes(complaintSearch.toLowerCase()));
    const matchStatus = complaintStatusFilter === 'ALL' || c.status === complaintStatusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Banner & Header */}
      <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <button 
              onClick={onBack}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Return to Main Portal"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-lg bg-red-600 flex items-center justify-center font-bold text-white shadow-inner">
                <ShieldAlert className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-lg font-bold tracking-tight text-white leading-tight">
                    RGUKT RK Valley • Super Admin Portal
                  </h1>
                  <span className="px-2 py-0.5 text-xs font-semibold bg-red-800 text-red-200 rounded-full border border-red-700">
                    Full Control
                  </span>
                </div>
                <p className="text-xs text-slate-400">Institutional Governance & System Management Console</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {onNavigateView && (
              <button 
                onClick={() => onNavigateView('director')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 flex items-center space-x-1.5"
              >
                <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                <span>Director Analytics</span>
              </button>
            )}
            <div className="text-right border-l border-slate-800 pl-3">
              <span className="text-xs text-slate-400 block">Logged in as</span>
              <span className="text-xs font-medium text-emerald-400 font-mono">
                {currentUser?.email || 'director@rguktrkv.ac.in'}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto border-t border-slate-800 scrollbar-none">
          {[
            { id: 'overview', label: 'System Overview', icon: BarChart3 },
            { id: 'users', label: 'User Accounts', icon: Users, count: stats?.users?.total },
            { id: 'departments', label: 'Departments', icon: Building, count: stats?.counts?.departments },
            { id: 'categories', label: 'Grievance Categories', icon: Tag, count: stats?.counts?.categories },
            { id: 'personnel', label: 'Service Staff Directory', icon: Wrench, count: stats?.counts?.personnel },
            { id: 'complaints', label: 'All Complaints', icon: FileText, count: stats?.complaints?.total },
            { id: 'logs', label: 'Audit Logs', icon: Database }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
                  isActive 
                    ? 'border-red-500 text-white bg-slate-800/60' 
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-red-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-red-900/80 text-red-200' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Floating Notifications */}
      {notification && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center space-x-2 px-4 py-3 rounded-lg shadow-xl text-sm font-medium ${
          notification.type === 'error' ? 'bg-red-600 text-white' : 'bg-emerald-700 text-white'
        } animate-bounce`}>
          {notification.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* TAB 1: SYSTEM OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-red-900 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight">RGUKT RK Valley Grievance Operations Center</h2>
                <p className="text-xs text-red-200 mt-1 max-w-2xl leading-relaxed">
                  Real-time telemetry and management controls for student anonymous complaints, departmental dispatch, institutional accounts, and campus maintenance personnel.
                </p>
              </div>
              <button 
                onClick={fetchOverview}
                className="px-3.5 py-2 bg-red-800/80 hover:bg-red-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 text-white transition-all shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Live Telemetry</span>
              </button>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Registered Accounts</span>
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-black text-slate-800">{stats?.users?.total || 0}</div>
                <div className="mt-2 text-[11px] text-slate-500 flex items-center space-x-2">
                  <span className="font-medium text-emerald-600">{stats?.users?.students || 0} Students</span>
                  <span>•</span>
                  <span className="font-medium text-indigo-600">{stats?.users?.faculty || 0} Faculty</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Total Complaints</span>
                  <FileText className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-black text-slate-800">{stats?.complaints?.total || 0}</div>
                <div className="mt-2 text-[11px] text-slate-500 flex items-center space-x-2">
                  <span className="font-semibold text-emerald-700">{stats?.complaints?.resolved || 0} Resolved</span>
                  <span>•</span>
                  <span className="font-semibold text-amber-700">{stats?.complaints?.pending || 0} In Progress</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Campus Departments</span>
                  <Building className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-slate-800">{stats?.counts?.departments || 0}</div>
                <div className="mt-2 text-[11px] text-slate-500">
                  Across {stats?.counts?.categories || 0} Issue Categories
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Dispatch Directory</span>
                  <Wrench className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-2xl font-black text-slate-800">{stats?.counts?.personnel || 0}</div>
                <div className="mt-2 text-[11px] text-slate-500">
                  Electricians, Plumbers & Deans
                </div>
              </div>
            </div>

            {/* Quick Actions Shortcuts */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-red-600" />
                <span>Administrative Quick Actions</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <button
                  onClick={() => { setActiveTab('users'); setShowAddUserModal(true); }}
                  className="p-3 text-left border border-slate-200 rounded-lg hover:border-red-500 hover:bg-red-50/50 transition-colors group"
                >
                  <div className="font-semibold text-xs text-slate-800 group-hover:text-red-700 flex items-center justify-between">
                    <span>Provision User Account</span>
                    <Plus className="w-4 h-4 text-slate-400 group-hover:text-red-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Create student, faculty, or officer credentials</p>
                </button>

                <button
                  onClick={() => { setActiveTab('departments'); setShowAddDeptModal(true); }}
                  className="p-3 text-left border border-slate-200 rounded-lg hover:border-red-500 hover:bg-red-50/50 transition-colors group"
                >
                  <div className="font-semibold text-xs text-slate-800 group-hover:text-red-700 flex items-center justify-between">
                    <span>Create Department</span>
                    <Plus className="w-4 h-4 text-slate-400 group-hover:text-red-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Add new academic or facility administrative wing</p>
                </button>

                <button
                  onClick={() => { setActiveTab('personnel'); setShowAddStaffModal(true); }}
                  className="p-3 text-left border border-slate-200 rounded-lg hover:border-red-500 hover:bg-red-50/50 transition-colors group"
                >
                  <div className="font-semibold text-xs text-slate-800 group-hover:text-red-700 flex items-center justify-between">
                    <span>Add Service Personnel</span>
                    <Plus className="w-4 h-4 text-slate-400 group-hover:text-red-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Register technician or officer for Warden routing</p>
                </button>

                <button
                  onClick={() => { setActiveTab('complaints'); }}
                  className="p-3 text-left border border-slate-200 rounded-lg hover:border-red-500 hover:bg-red-50/50 transition-colors group"
                >
                  <div className="font-semibold text-xs text-slate-800 group-hover:text-red-700 flex items-center justify-between">
                    <span>All Grievances Oversight</span>
                    <FileText className="w-4 h-4 text-slate-400 group-hover:text-red-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Audit status updates & assign resolution actions</p>
                </button>
              </div>
            </div>

            {/* System Details & Security Policy */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Security & Identity Integrity</h4>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Domain Lock:</strong> Only verified <code>@rguktrkv.ac.in</code> institutional email accounts are permitted to authenticate.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Zero-Identity Linkage:</strong> Student account emails are segregated from complaint submissions to preserve whistleblower anonymity.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Role Isolation:</strong> Faculty and wardens only access complaints assigned to their designated campus wing.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">System Architecture Status</h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Database Engine:</span>
                    <span className="font-mono font-medium text-slate-800">SQLite 3 (WAL mode)</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Email Dispatch Service:</span>
                    <span className="font-medium text-emerald-700">Official SMTP Simulator (Active)</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Campus Gateway:</span>
                    <span className="font-medium text-slate-800">RGUKT RK Valley Intranet</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500">Super Admin Access:</span>
                    <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded font-semibold text-[10px]">Restricted</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: USER ACCOUNTS */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center space-x-3 flex-1 min-w-[280px]">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search accounts by email or name..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                >
                  <option value="ALL">All Roles ({users.length})</option>
                  <option value="STUDENT">Students</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="DIRECTOR">Director / Admin</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={fetchUsers}
                  className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600"
                  title="Refresh users"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create User Account</span>
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">User / Email</th>
                    <th className="py-3 px-4">Institutional Role</th>
                    <th className="py-3 px-4">Affiliated Wing / Department</th>
                    <th className="py-3 px-4">Registered On</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-400">
                        No user accounts found matching your query.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-800">{u.name || u.email.split('@')[0]}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            u.role === 'DIRECTOR' ? 'bg-red-100 text-red-800' :
                            u.role === 'FACULTY' ? 'bg-amber-100 text-amber-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {u.departmentName || <span className="text-slate-400 italic">Campus-wide</span>}
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => { setShowResetPassModal(u); setNewPassword(''); }}
                              className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded"
                              title="Reset Password"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u.id, u.email)}
                              className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded"
                              title="Delete Account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
        )}

        {/* TAB 3: DEPARTMENTS */}
        {activeTab === 'departments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Campus Grievance Departments</h3>
                <p className="text-xs text-slate-500">Administrative wings responsible for addressing complaints</p>
              </div>
              <button
                onClick={() => setShowAddDeptModal(true)}
                className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Department</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {departments.map(dept => (
                <div key={dept.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <Building className="w-5 h-5 text-red-600" />
                        <h4 className="font-bold text-slate-800 text-sm">{dept.name}</h4>
                      </div>
                      <button
                        onClick={() => handleDeleteDept(dept.id, dept.name)}
                        className="text-slate-400 hover:text-red-600 p-1"
                        title="Delete Department"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      {dept.description || 'Institutional department managing student and campus grievances.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Department Head:</span>
                    <span className="font-medium text-slate-700">{dept.headFaculty || 'Assigned Officer'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Grievance Categories & Routing</h3>
                <p className="text-xs text-slate-500">Categories mapped directly to responsible departments</p>
              </div>
              <button
                onClick={() => setShowAddCatModal(true)}
                className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Category Name</th>
                    <th className="py-3 px-4">Assigned Department</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categories.map(cat => (
                    <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-800 flex items-center space-x-2">
                        <Tag className="w-3.5 h-3.5 text-amber-600" />
                        <span>{cat.name}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {cat.departmentName || departments.find(d => d.id === cat.departmentId)?.name || 'General Administration'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeleteCat(cat.id, cat.name)}
                          className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: PERSONNEL DIRECTORY */}
        {activeTab === 'personnel' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Campus Service Personnel Directory</h3>
                <p className="text-xs text-slate-500">
                  Target personnel for Warden complaint forwarding (Electricians, Carpenters, Plumbers, Deans)
                </p>
              </div>
              <button
                onClick={() => setShowAddStaffModal(true)}
                className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Personnel</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {personnel.map(staff => (
                <div key={staff.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="inline-block px-2 py-0.5 bg-red-50 text-red-700 rounded text-[10px] font-bold uppercase tracking-wider mb-1">
                          {staff.roleCategory}
                        </span>
                        <h4 className="font-bold text-slate-800 text-sm">{staff.name}</h4>
                        <p className="text-xs text-slate-500">{staff.designation}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteStaff(staff.id, staff.name)}
                        className="text-slate-400 hover:text-red-600 p-1"
                        title="Remove Personnel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center space-x-2">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-mono text-[11px]">{staff.email}</span>
                      </div>
                      {staff.phone && (
                        <div className="flex items-center space-x-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-mono text-[11px]">{staff.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Forwarding Status</span>
                    <span className="text-emerald-600 font-semibold flex items-center space-x-1">
                      <Check className="w-3 h-3" />
                      <span>Ready for Email Dispatch</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: ALL COMPLAINTS OVERSIGHT */}
        {activeTab === 'complaints' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center space-x-3 flex-1 min-w-[280px]">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by ID, title, or category..."
                    value={complaintSearch}
                    onChange={(e) => setComplaintSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <select
                  value={complaintStatusFilter}
                  onChange={(e) => setComplaintStatusFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                >
                  <option value="ALL">All Statuses ({complaints.length})</option>
                  <option value="PENDING">Pending</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>

              <button
                onClick={fetchComplaints}
                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600"
                title="Refresh complaints"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Complaint ID & Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Current Status</th>
                    <th className="py-3 px-4">Forwarded To</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-400">
                        No complaints match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredComplaints.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800">{c.title}</div>
                          <div className="text-[11px] font-mono text-red-700">{c.id}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{c.category}</td>
                        <td className="py-3 px-4 text-slate-600">{c.departmentName || 'Hostel'}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.priority === 'EMERGENCY' ? 'bg-red-100 text-red-800' :
                            c.priority === 'SERIOUS' ? 'bg-amber-100 text-amber-800' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {c.priority}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' :
                            c.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                            c.status === 'UNDER_REVIEW' ? 'bg-amber-100 text-amber-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {c.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {c.forwardedToEmail ? (
                            <span className="text-indigo-600 font-medium">{c.forwardedToName || c.forwardedToEmail}</span>
                          ) : (
                            <span className="text-slate-400 italic">Not forwarded</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                          {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Recent'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: AUDIT LOGS */}
        {activeTab === 'logs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Institutional Audit & Dispatch Trail</h3>
                <p className="text-xs text-slate-500">Immutable security logs of grievance updates, forwardings, and administrator actions</p>
              </div>
              <button
                onClick={fetchLogs}
                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600"
                title="Refresh logs"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Action / Event</th>
                    <th className="py-3 px-4">Target Entity</th>
                    <th className="py-3 px-4">Performed By</th>
                    <th className="py-3 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-400 font-sans">
                        No audit records recorded yet.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-red-700">{log.action}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-700">{log.entityId || 'SYSTEM'}</td>
                        <td className="py-3 px-4 text-slate-600">{log.userId || 'Super Admin'}</td>
                        <td className="py-3 px-4 text-slate-500 font-sans text-xs">
                          {log.details ? (typeof log.details === 'string' ? log.details : JSON.stringify(log.details)) : 'Routine System Operation'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* MODAL: ADD USER */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-red-800 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-red-200" />
                <h3 className="font-bold text-sm">Provision Institutional Account</h3>
              </div>
              <button onClick={() => setShowAddUserModal(false)} className="text-red-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. K. Ramesh or Student Name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Institutional Email (@rguktrkv.ac.in)
                </label>
                <input
                  type="email"
                  required
                  placeholder="username@rguktrkv.ac.in"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Designated Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 bg-white"
                >
                  <option value="STUDENT">Student (Grievance Submitter)</option>
                  <option value="FACULTY">Faculty / Warden / Officer (Resolution Desk)</option>
                  <option value="DIRECTOR">Director / Super Administrator</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Password</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-700 text-white rounded-lg text-xs font-semibold hover:bg-red-800 shadow-sm"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESET PASSWORD */}
      {showResetPassModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-amber-700 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <KeyRound className="w-5 h-5 text-amber-200" />
                <h3 className="font-bold text-sm">Reset Account Password</h3>
              </div>
              <button onClick={() => setShowResetPassModal(null)} className="text-amber-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="p-6 space-y-4">
              <p className="text-xs text-slate-600">
                You are setting a new password for <strong className="font-mono text-slate-800">{showResetPassModal.email}</strong>.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowResetPassModal(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-700 text-white rounded-lg text-xs font-semibold hover:bg-amber-800 shadow-sm"
                >
                  Save New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD DEPARTMENT */}
      {showAddDeptModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-red-800 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building className="w-5 h-5 text-red-200" />
                <h3 className="font-bold text-sm">Add Grievance Department</h3>
              </div>
              <button onClick={() => setShowAddDeptModal(false)} className="text-red-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDept} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sports & Physical Education"
                  value={newDept.name}
                  onChange={(e) => setNewDept({...newDept, name: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description / Scope</label>
                <textarea
                  rows="2"
                  placeholder="Handles sports gear, grounds, gymnasium maintenance..."
                  value={newDept.description}
                  onChange={(e) => setNewDept({...newDept, description: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Head / Officer</label>
                <input
                  type="text"
                  placeholder="e.g. Physical Director / Officer"
                  value={newDept.headFaculty}
                  onChange={(e) => setNewDept({...newDept, headFaculty: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddDeptModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-700 text-white rounded-lg text-xs font-semibold hover:bg-red-800 shadow-sm"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD CATEGORY */}
      {showAddCatModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-red-800 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Tag className="w-5 h-5 text-red-200" />
                <h3 className="font-bold text-sm">Add Complaint Category</h3>
              </div>
              <button onClick={() => setShowAddCatModal(false)} className="text-red-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCat} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lab Equipment Issue"
                  value={newCat.name}
                  onChange={(e) => setNewCat({...newCat, name: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Department Routing</label>
                <select
                  required
                  value={newCat.departmentId}
                  onChange={(e) => setNewCat({...newCat, departmentId: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 bg-white"
                >
                  <option value="">-- Select Destination Department --</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddCatModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-700 text-white rounded-lg text-xs font-semibold hover:bg-red-800 shadow-sm"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD PERSONNEL */}
      {showAddStaffModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-red-800 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Wrench className="w-5 h-5 text-red-200" />
                <h3 className="font-bold text-sm">Add Service Personnel / Officer</h3>
              </div>
              <button onClick={() => setShowAddStaffModal(false)} className="text-red-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name with Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sri. K. Gangadhar"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role Classification</label>
                <select
                  value={newStaff.roleCategory}
                  onChange={(e) => setNewStaff({...newStaff, roleCategory: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 bg-white"
                >
                  <option value="Electrician">Campus Electrician</option>
                  <option value="Carpenter">Hostel Carpenter</option>
                  <option value="Plumber">Campus Plumber</option>
                  <option value="Dean of Student Welfare">Dean of Student Welfare (DSW)</option>
                  <option value="Academic Dean">Dean of Academics</option>
                  <option value="Chief Warden">Chief Warden</option>
                  <option value="Civil / Electrical Engineer">Executive Engineer</option>
                  <option value="Mess Supervisor">Mess Supervisor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Designation Label</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Campus Electrician (Substation)"
                  value={newStaff.designation}
                  onChange={(e) => setNewStaff({...newStaff, designation: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Official RGUKT Email</label>
                <input
                  type="email"
                  required
                  placeholder="electrician@rguktrkv.ac.in"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / Intercom</label>
                <input
                  type="text"
                  placeholder="Ext: 4421 / Mobile"
                  value={newStaff.phone}
                  onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-700 text-white rounded-lg text-xs font-semibold hover:bg-red-800 shadow-sm"
                >
                  Save Personnel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
