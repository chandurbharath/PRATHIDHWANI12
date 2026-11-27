import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, Search, Clock, HelpCircle, Shield, FileText, 
  ArrowRight, CheckCircle2, ChevronRight, Lock, EyeOff, Building, ExternalLink
} from 'lucide-react';
import { PrivacyBanner } from './SharedUI';

export default function StudentDashboard({ onNavigate, user }) {
  const [recentId, setRecentId] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('last_prathidhwani_complaint_id');
    if (saved) setRecentId(saved);
  }, []);

  return (
    <div className="space-y-8">
      {/* Privacy Notice Banner */}
      <PrivacyBanner />

      {/* Welcome Header */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2">
            <Shield className="w-3.5 h-3.5" />
            <span>Authenticated Student Session</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Student Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Submit anonymous grievances safely. Your personal details will never be exposed.
          </p>
        </div>

        {recentId && (
          <div className="bg-slate-50 border border-blue-200/80 p-3.5 rounded-xl text-xs flex items-center gap-3">
            <div>
              <span className="text-slate-500 block">Recently Lodged ID:</span>
              <strong className="text-blue-700 font-mono text-sm">{recentId}</strong>
            </div>
            <button
              onClick={() => onNavigate('track', recentId)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-xs transition-colors"
            >
              Track Now
            </button>
          </div>
        )}
      </div>

      {/* 4 Core Cards requested: Raise Complaint, Track Complaint, Complaint History, Help / Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* 1. Raise Complaint */}
        <div 
          onClick={() => onNavigate('raise')}
          className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-500 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <PlusCircle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors">
              Raise Complaint
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Submit a new grievance regarding hostel, academic, mess, infrastructure or faculty.
            </p>
          </div>
          <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
            <span>Launch Form</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* 2. Track Complaint */}
        <div 
          onClick={() => onNavigate('track')}
          className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-500 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">
              Track Complaint
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Check live status, faculty assignments, official review remarks, and progress timeline.
            </p>
          </div>
          <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
            <span>Track with ID</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* 3. Complaint History */}
        <div 
          onClick={() => onNavigate('history')}
          className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-cyan-500 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center mb-4 group-hover:bg-cyan-600 group-hover:text-white transition-colors">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 group-hover:text-cyan-700 transition-colors">
              Complaint History
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Access your locally saved Complaint IDs to view full chronological lifecycle logs.
            </p>
          </div>
          <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-cyan-700">
            <span>View Saved IDs</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* 4. Help / Guidelines */}
        <div 
          onClick={() => onNavigate('help')}
          className="group bg-white p-6 rounded-2xl border border-slate-200 hover:border-emerald-500 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 group-hover:text-emerald-600 transition-colors">
              Help / Guidelines
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Read RGUKT grievance norms, escalation matrices, and privacy protection protocols.
            </p>
          </div>
          <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-600">
            <span>Read Guidelines</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Anonymity Pledge Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
            <EyeOff className="w-4 h-4" />
            <span>Why Prathidhwani protects you:</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            By eliminating all personal contact fields, roll numbers, and identity indicators, students can safely report real issues without fear of academic or personal retaliation.
          </p>
        </div>
        <button
          onClick={() => onNavigate('raise')}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shrink-0 flex items-center gap-2 shadow-lg shadow-blue-500/30"
        >
          <span>Submit Grievance Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
