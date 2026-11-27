import React, { useState, useEffect } from 'react';
import {
  Shield, CheckCircle2, UserCheck, Lock, PhoneOff, UserX,
  ArrowRight, Sparkles, Building2, EyeOff, FileText, ChevronRight,
  HelpCircle, Compass, ShieldCheck, Clock
} from 'lucide-react';
import { getDynamicGreeting } from './SharedUI';

export default function HomeWelcome({ onSelectPortal, onTrackDirect }) {
  const [greeting, setGreeting] = useState(getDynamicGreeting());

  useEffect(() => {
    setGreeting(getDynamicGreeting());
    const interval = setInterval(() => {
      setGreeting(getDynamicGreeting());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-12 pb-16">
      {/* Modern, High-Contrast Premium University Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-rgukt-950 text-white p-8 md:p-14 shadow-2xl border border-slate-800">
        {/* Subtle ambient lighting */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-rgukt-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl z-10">
          {/* Dynamic Greeting Header Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 border border-white/15 text-gold-300 text-xs font-semibold mb-6 backdrop-blur-md shadow-sm">
            <span className="text-base">{greeting.emoji}</span>
            <span className="font-bold text-white">{greeting.text}!</span>
            <span className="text-slate-300 hidden sm:inline">• {greeting.subtext}</span>
          </div>

          <div className="flex items-center gap-4 sm:gap-5 mb-5">
            {/* Crisp white container badge for RGUKT RKV Logo for 100% sharp visibility */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-2xl p-2 shadow-xl border-2 border-gold-400/80 flex items-center justify-center shrink-0">
              <img
                src="/rgukt_logo_clean.png"
                alt="RGUKT RK Valley Official Emblem"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Prathidhwani
              </h1>
              <p className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-gold-400 mt-1">
                Rajiv Gandhi University of Knowledge Technologies – RK Valley
              </p>
            </div>
          </div>

          <p className="text-lg sm:text-2xl text-slate-100 font-medium italic mb-3">
            “Your Voice, Your Identity Protected.”
          </p>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed mb-8">
            A secure platform for RGUKT RKV students and faculty to report and resolve campus-related complaints without fear or bias. Complete anonymity guaranteed by design.
          </p>

          <div className="flex flex-wrap gap-4 items-center">
            <button
              onClick={() => onSelectPortal('student')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-semibold bg-rgukt-800 hover:bg-rgukt-700 text-white shadow-lg shadow-rgukt-900/50 border border-gold-400/40 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Access Student Portal</span>
              <ArrowRight className="w-4 h-4 text-gold-300" />
            </button>
            <button
              onClick={() => onTrackDirect()}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-[1.02]"
            >
              <FileText className="w-4 h-4 text-gold-300" />
              <span>Track Existing Complaint</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4 Designated Role Portals */}
      <section className="space-y-4">
        <section id="portals-section" className="space-y-4 pt-4">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Choose Your Designated Portal</h2>
            <p className="text-slate-600 text-sm mt-1">
              Verified institutional access for students, departmental faculty, executive directorate, and system administration
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Student Portal */}
            <div
              onClick={() => onSelectPortal('student')}
              className="group relative bg-white rounded-2xl p-6 border border-slate-200 hover:border-rgukt-700 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-rgukt-50 border border-rgukt-200 flex items-center justify-center text-rgukt-800 group-hover:bg-rgukt-800 group-hover:text-white transition-colors">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-rgukt-800 transition-colors">
                  Student Portal
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Raise anonymous campus grievances regarding Hostel, Mess, Academics, or Facilities. Track progress securely.
                </p>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Anonymous Lodging
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Lock className="w-3.5 h-3.5" /> No Identity Stored
                  </div>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-rgukt-800 font-semibold text-xs">
                <span>Enter Student Portal</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* 2. Faculty Portal */}
            <div
              onClick={() => onSelectPortal('faculty')}
              className="group relative bg-white rounded-2xl p-6 border border-slate-200 hover:border-amber-600 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 group-hover:bg-amber-700 group-hover:text-white transition-colors">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                  Faculty Portal
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Review assigned departmental complaints, take on-ground action, post progress notes, and resolve issues.
                </p>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-800 font-medium">
                    <UserCheck className="w-3.5 h-3.5" /> Departmental Queue
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <EyeOff className="w-3.5 h-3.5" /> Zero Access to Student ID
                  </div>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-amber-800 font-semibold text-xs">
                <span>Enter Faculty Portal</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* 3. Director Portal */}
            <div
              onClick={() => onSelectPortal('director')}
              className="group relative bg-white rounded-2xl p-6 border border-slate-200 hover:border-indigo-600 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-800 group-hover:bg-indigo-700 group-hover:text-white transition-colors">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-800 transition-colors">
                  Director Portal
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Campus-wide governance dashboard. Real-time KPI charts, overdue SLA escalations, and grievance dispatch.
                </p>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5 text-indigo-800 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Executive Analytics
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Direct Officer Assignment
                  </div>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-indigo-800 font-semibold text-xs">
                <span>Enter Director Portal</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* 4. Admin Portal */}
            <div
              onClick={() => onSelectPortal('admin')}
              className="group relative bg-white rounded-2xl p-6 border border-slate-200 hover:border-red-700 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-800 group-hover:bg-red-800 group-hover:text-white transition-colors">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-red-800 transition-colors">
                  Admin Portal
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  System configuration & user management. Manage institutional staff accounts, categories, departments, and audit logs.
                </p>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5 text-red-800 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" /> User & Dept Controls
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Security & Audit Logs
                  </div>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-red-800 font-semibold text-xs">
                <span>Enter Admin Portal</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </section>

        {/* Simple Workflow Illustration */}
        <section className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-slate-900">End-to-End System Workflow</h2>
            <p className="text-slate-500 text-sm mt-1">Structured resolution from anonymous submission to final closure</p>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative">
            {[
              { step: '1', title: 'Student', desc: 'Verified RGUKT RKV student' },
              { step: '2', title: 'Anonymous Complaint', desc: 'No personal details saved' },
              { step: '3', title: 'Department', desc: 'Auto-routed to respective wing' },
              { step: '4', title: 'Faculty', desc: 'Assigned officer investigates' },
              { step: '5', title: 'Resolution', desc: 'Corrective action taken' },
              { step: '6', title: 'Status Update', desc: 'Tracked via Complaint ID' },
            ].map((item, idx, arr) => (
              <React.Fragment key={item.step}>
                <div className="flex-1 flex flex-col items-center text-center p-3 bg-slate-50 hover:bg-emerald-50/40 rounded-xl border border-slate-200/60 transition-colors w-full md:w-auto">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-extrabold text-sm flex items-center justify-center mb-2 shadow-sm shadow-emerald-600/30 ring-2 ring-emerald-200">
                    {item.step}
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                </div>
                {idx < arr.length - 1 && (
                  <div className="hidden md:flex text-emerald-600 font-extrabold text-xl scale-125 px-1 animate-pulse">
                    →
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </section>

        {/* Privacy Guarantee Explanation Section */}
        <section className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white rounded-2xl p-8 shadow-md border border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-rgukt-800/80 border border-gold-400/40 rounded-xl text-gold-300">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Privacy Architecture & Anonymous Safeguards</h3>
              <p className="text-slate-300 text-xs">RGUKT RK Valley Student Privacy Protection Standards</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <UserX className="w-5 h-5 text-rose-400 mb-2" />
              <h5 className="font-semibold text-sm text-white">No Student Name</h5>
              <p className="text-xs text-slate-300 mt-1">Student name is never requested, saved, or rendered anywhere in the portal.</p>
            </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <PhoneOff className="w-5 h-5 text-gold-400 mb-2" />
              <h5 className="font-semibold text-sm text-white">No Phone Number</h5>
              <p className="text-xs text-slate-300 mt-1">No mobile number or SMS contact details required to lodge or track complaints.</p>
            </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <EyeOff className="w-5 h-5 text-amber-300 mb-2" />
              <h5 className="font-semibold text-sm text-white">Zero Public Details</h5>
              <p className="text-xs text-slate-300 mt-1">Complaints are shielded from peer exposure; only relevant officers see grievance texts.</p>
            </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <Sparkles className="w-5 h-5 text-emerald-400 mb-2" />
              <h5 className="font-semibold text-sm text-white">Unique Auto ID</h5>
              <p className="text-xs text-slate-300 mt-1">Every submission is minted with a secure hash code (e.g., PRD-2026-000124).</p>
            </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <FileText className="w-5 h-5 text-red-400 mb-2" />
              <h5 className="font-semibold text-sm text-white">ID-Only Tracking</h5>
              <p className="text-xs text-slate-300 mt-1">Only the Complaint ID key can fetch status and resolution milestones.</p>
            </div>
          </div>
        </section>
    </div>
  );
}
