import React, { useState, useEffect } from 'react';
import { 
  Shield, CheckCircle2, UserCheck, Lock, LogOut, FileText, 
  Search, PlusCircle, Building2, User, ChevronRight, Home as HomeIcon,
  ShieldAlert, Settings
} from 'lucide-react';

import HomeWelcome from './components/HomeWelcome';
import FullScreenOpeningVideo from './components/FullScreenOpeningVideo';
import VerificationModal from './components/VerificationModal';
import StudentDashboard from './components/StudentDashboard';
import RaiseComplaint from './components/RaiseComplaint';
import TrackComplaint from './components/TrackComplaint';
import FacultyDashboard from './components/FacultyDashboard';
import DirectorDashboard from './components/DirectorDashboard';
import AdminPortal from './components/AdminPortal';
import ComplaintHistory from './components/ComplaintHistory';
import HelpGuidelines from './components/HelpGuidelines';

export default function App() {
  const [showAnimation, setShowAnimation] = useState(true);
  const [currentView, setCurrentView] = useState('home');
  const [selectedRole, setSelectedRole] = useState('student');
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [activeTrackingId, setActiveTrackingId] = useState('');

  useEffect(() => {
    const savedUser = sessionStorage.getItem('prathidhwani_user');
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        setVerifiedUser(u);
      } catch (e) {}
    }
  }, []);

  const handleSelectPortal = (role) => {
    setSelectedRole(role);
    if (verifiedUser && verifiedUser.role === role) {
      if (role === 'student') setCurrentView('student-dashboard');
      else if (role === 'faculty') setCurrentView('faculty-dashboard');
      else if (role === 'director') setCurrentView('director-dashboard');
      else if (role === 'admin') setCurrentView('admin-portal');
    } else {
      setCurrentView('verification');
    }
  };

  const handleVerified = (userData) => {
    setVerifiedUser(userData);
    sessionStorage.setItem('prathidhwani_user', JSON.stringify(userData));

    if (userData.role === 'student') {
      setCurrentView('student-dashboard');
    } else if (userData.role === 'faculty') {
      setCurrentView('faculty-dashboard');
    } else if (userData.role === 'director') {
      setCurrentView('director-dashboard');
    } else if (userData.role === 'admin') {
      setCurrentView('admin-portal');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('prathidhwani_user');
    setVerifiedUser(null);
    setCurrentView('home');
  };

  const handleTrackDirect = (id = '') => {
    setActiveTrackingId(id);
    setCurrentView('track');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Institutional Top Navbar with RGUKT RKV Logo and Maroon Accents */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-rgukt-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-2 flex items-center justify-between">
          {/* Logo & Portal Identity */}
          <div 
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <img 
              src="/rgukt_logo_clean.png" 
              alt="RGUKT RK Valley Logo" 
              className="w-12 h-12 object-contain group-hover:scale-105 transition-transform drop-shadow"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl text-rgukt-900 tracking-tight block leading-none">
                  Prathidhwani
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-rgukt-50 text-rgukt-800 border border-rgukt-200">
                  RGUKT RKV
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase block mt-1">
                Anonymous Grievance Redressal System
              </span>
            </div>
          </div>

          {/* Quick Nav Links */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            <button
              onClick={() => setCurrentView('home')}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${currentView === 'home' ? 'bg-rgukt-50 text-rgukt-900 font-bold border border-rgukt-200' : 'text-slate-600 hover:text-rgukt-800'}`}
            >
              Home
            </button>

            <button
              onClick={() => handleTrackDirect()}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${currentView === 'track' ? 'bg-rgukt-50 text-rgukt-900 font-bold border border-rgukt-200' : 'text-slate-600 hover:text-rgukt-800'}`}
            >
              Track Complaint
            </button>

            {/* Portal navigation buttons for Director and Admin */}
            {verifiedUser?.role === 'director' && (
              <button
                onClick={() => setCurrentView('director-dashboard')}
                className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-colors border ${
                  currentView === 'director-dashboard' 
                    ? 'bg-indigo-700 text-white border-indigo-800 shadow-sm' 
                    : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Director Portal</span>
              </button>
            )}

            {(verifiedUser?.role === 'admin' || verifiedUser?.role === 'director') && (
              <button
                onClick={() => setCurrentView('admin-portal')}
                className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-colors border ${
                  currentView === 'admin-portal' 
                    ? 'bg-red-700 text-white border-red-800 shadow-sm' 
                    : 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Admin Portal</span>
              </button>
            )}

            {verifiedUser ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <span className="hidden sm:inline text-[11px] text-rgukt-900 font-medium bg-rgukt-50 border border-rgukt-200 px-2.5 py-1 rounded-lg">
                  {verifiedUser.role.toUpperCase()} ({verifiedUser.department || 'RKV Campus'})
                </span>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold transition-colors border border-rose-200"
                  title="Logout Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setCurrentView('verification')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-rgukt-700 to-rgukt-800 hover:from-rgukt-600 hover:to-rgukt-700 text-white font-semibold transition-all shadow-md shadow-rgukt-900/20 border border-gold-500/20"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* First Opening Animation Splash */}
      {showAnimation && (
        <FullScreenOpeningVideo 
          onFinished={() => setShowAnimation(false)}
        />
      )}

      {/* Main Container */}
      <main className="flex-1 w-full">
        {currentView === 'home' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <HomeWelcome 
              onSelectPortal={handleSelectPortal} 
              onTrackDirect={handleTrackDirect}
            />
          </div>
        )}

        {currentView === 'verification' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <VerificationModal
              initialRole={selectedRole}
              onVerified={handleVerified}
              onCancel={() => setCurrentView('home')}
            />
          </div>
        )}

        {currentView === 'student-dashboard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <StudentDashboard
              user={verifiedUser}
              onNavigate={(dest, id) => {
                if (dest === 'raise') setCurrentView('raise');
                else if (dest === 'track') handleTrackDirect(id || '');
                else if (dest === 'history') setCurrentView('history');
                else if (dest === 'help') setCurrentView('help');
              }}
            />
          </div>
        )}

        {currentView === 'raise' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <RaiseComplaint
              onTrackComplaint={(id) => handleTrackDirect(id)}
              onBack={() => setCurrentView('student-dashboard')}
            />
          </div>
        )}

        {currentView === 'track' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <TrackComplaint
              initialId={activeTrackingId}
              onBack={() => {
                if (verifiedUser?.role === 'faculty') setCurrentView('faculty-dashboard');
                else if (verifiedUser?.role === 'director') setCurrentView('director-dashboard');
                else setCurrentView('student-dashboard');
              }}
            />
          </div>
        )}

        {currentView === 'history' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <ComplaintHistory
              onTrackComplaint={(id) => handleTrackDirect(id)}
              onBack={() => setCurrentView('student-dashboard')}
            />
          </div>
        )}

        {currentView === 'help' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <HelpGuidelines
              onBack={() => setCurrentView('student-dashboard')}
            />
          </div>
        )}

        {currentView === 'faculty-dashboard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <FacultyDashboard
              user={verifiedUser}
              onSelectComplaint={(id) => handleTrackDirect(id)}
            />
          </div>
        )}

        {currentView === 'director-dashboard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-4 flex items-center justify-between bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-xl">
              <div className="flex items-center space-x-2 text-xs text-amber-800">
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                <span>You are in <strong>Director Analytics Mode</strong>. To configure institutional accounts, departments, staff directory & categories:</span>
              </div>
              <button
                onClick={() => setCurrentView('admin-portal')}
                className="px-3 py-1 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold rounded-lg shadow-sm"
              >
                Open Admin Portal Console
              </button>
            </div>
            <DirectorDashboard
              user={verifiedUser}
              onSelectComplaint={(id) => handleTrackDirect(id)}
            />
          </div>
        )}

        {currentView === 'admin-portal' && (
          <AdminPortal
            currentUser={verifiedUser}
            onBack={() => setCurrentView('home')}
            onNavigateView={(v) => {
              if (v === 'director') setCurrentView('director-dashboard');
              else setCurrentView(v);
            }}
          />
        )}
      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 mt-16 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/rgukt_logo_clean.png" alt="RGUKT RKV" className="w-5 h-5 object-contain" />
            <span className="font-semibold text-slate-800">Prathidhwani</span>
            <span>— Rajiv Gandhi University of Knowledge Technologies, RK Valley Campus</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Student Privacy Protocol v2.6</span>
            <span>•</span>
            <span className="text-rgukt-800 font-medium">Domain: @rguktrkv.ac.in Verified</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
