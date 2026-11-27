import React, { useState } from 'react';
import { Mail, CheckCircle, AlertCircle, ArrowLeft, Lock, UserPlus, LogIn, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function VerificationModal({ initialRole = 'student', onVerified, onCancel }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState(initialRole);
  const [department, setDepartment] = useState('General');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your official college email ID (@rguktrkv.ac.in).');
      return;
    }

    if (!cleanEmail.toLowerCase().endsWith('@rguktrkv.ac.in')) {
      setError('Institutional domain mismatch: Please use your official email ending with @rguktrkv.ac.in (e.g. r200101@rguktrkv.ac.in).');
      return;
    }

    if (!password) {
      setError('Please enter your account password.');
      return;
    }

    if (activeTab === 'register') {
      if (password.length < 4) {
        setError('Password must be at least 4 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter.');
        return;
      }
    }

    if (!password) {
      setError('Please enter your institutional password.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = activeTab === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload = activeTab === 'register'
        ? { email: cleanEmail, password, role, department }
        : { email: cleanEmail, password, role };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || 'Authentication failed. Please check credentials.');
      } else {
        if (activeTab === 'register') {
          setSuccessMsg('Account created successfully! Logging you in...');
          setTimeout(() => {
            onVerified(data.user || data);
          }, 800);
        } else {
          setSuccessMsg(data.message || 'Login successful!');
          setTimeout(() => {
            onVerified(data);
          }, 600);
        }
      }
    } catch (err) {
      setError('Server unreachable. Please verify network connectivity.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoRole, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setRole(demoRole);
    setPassword(demoPass);
    setConfirmPassword(demoPass);
    setError('');
    setActiveTab('login');
  };

  return (
    <div className="max-w-md mx-auto my-8 bg-white rounded-3xl p-8 border border-slate-200/90 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
        <span className="text-xs bg-rgukt-50 text-rgukt-800 font-semibold px-2.5 py-1 rounded-full border border-rgukt-200">
          Institutional Security
        </span>
      </div>

      <div className="text-center mb-5">
        <img
          src="/rgukt_logo_clean.png"
          alt="RGUKT RK Valley"
          className="w-14 h-14 mx-auto mb-2 object-contain drop-shadow"
        />
        <h2 className="text-xl font-extrabold text-slate-900">
          {activeTab === 'login' ? 'Institutional Login' : 'Create Secure Account'}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Rajiv Gandhi University of Knowledge Technologies – RK Valley
        </p>
      </div>

      {/* Login vs Register Tabs */}
      <div className="flex p-1 bg-slate-100 rounded-2xl mb-5">
        <button
          type="button"
          onClick={() => { setActiveTab('login'); setError(''); setSuccessMsg(''); }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${activeTab === 'login'
            ? 'bg-white text-rgukt-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
            }`}
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Login</span>
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('register'); setError(''); setSuccessMsg(''); }}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${activeTab === 'register'
            ? 'bg-white text-rgukt-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
            }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Create Account</span>
        </button>
      </div>

      {/* Privacy Guarantee Note */}
      <div className="mb-5 bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl text-xs text-slate-600 flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-rgukt-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="text-slate-800">Guaranteed Anonymity:</strong> Your account secures login access. Your personal identity and email are <strong>NEVER</strong> stored with or displayed alongside anonymous complaints.
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2 relative z-10">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs flex items-center gap-2 relative z-10">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleAuth} className="space-y-3.5">
        {/* Role Selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Designated Role
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'student', label: 'Student' },
              { id: 'faculty', label: 'Faculty' },
              { id: 'director', label: 'Director' },
              { id: 'admin', label: 'Admin' }
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all ${role === r.id
                  ? 'bg-rgukt-800 text-white border-rgukt-800 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Email Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            College Email ID (@rguktrkv.ac.in)
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@rguktrkv.ac.in"
              required
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rgukt-700 text-xs sm:text-sm bg-slate-50/50"
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter institutional password"
              required
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rgukt-700 text-xs sm:text-sm bg-slate-50/50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Confirm Password on Register */}
        {activeTab === 'register' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rgukt-700 text-xs sm:text-sm bg-slate-50/50"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-gradient-to-r from-rgukt-700 to-rgukt-800 hover:from-rgukt-600 hover:to-rgukt-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 border border-gold-500/20 mt-2"
        >
          {loading
            ? (activeTab === 'register' ? 'Creating Account...' : 'Logging In...')
            : (activeTab === 'register' ? 'Register Account' : 'Log In Securely')
          }
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
          <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
          <span>Only RGUKT institutional email IDs are allowed.</span>
        </div>
      </form>

      {/* Demo Credentials Section for testing */}
      <div className="mt-6 pt-4 border-t border-slate-200/80">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
          Quick Demo Accounts (Click to Fill)
        </p>
        <div className="grid grid-cols-1 gap-1">
          <button
            type="button"
            onClick={() => fillDemo('student.demo@rguktrkv.ac.in', 'student', 'student@123')}
            className="text-left px-3 py-1.5 bg-slate-50 hover:bg-rgukt-50 border border-slate-200 rounded-lg flex items-center justify-between text-slate-700"
          >
            <span>student.demo@rguktrkv.ac.in</span>
            <span className="text-[10px] bg-rgukt-100 text-rgukt-800 px-1.5 py-0.5 rounded font-medium">Student</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo('warden.hostel@rguktrkv.ac.in', 'faculty', 'warden@123')}
            className="text-left px-3 py-1.5 bg-slate-50 hover:bg-amber-50 border border-slate-200 rounded-lg flex items-center justify-between text-slate-700"
          >
            <span>warden.hostel@rguktrkv.ac.in</span>
            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-medium">Faculty</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo('director@rguktrkv.ac.in', 'director', 'director@123')}
            className="text-left px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 border border-slate-200 rounded-lg flex items-center justify-between text-slate-700"
          >
            <span>director@rguktrkv.ac.in</span>
            <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-medium">Director</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo('admin@rguktrkv.ac.in', 'admin', 'admin@123')}
            className="text-left px-3 py-1.5 bg-slate-50 hover:bg-red-50 border border-slate-200 rounded-lg flex items-center justify-between text-slate-700"
          >
            <span>admin@rguktrkv.ac.in</span>
            <span className="text-[10px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-medium">Admin</span>
          </button>
        </div>
      </div>
    </div>
  );
}
