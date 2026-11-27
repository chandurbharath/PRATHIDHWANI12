import React from 'react';
import { Shield, BookOpen, Lock, AlertTriangle, ArrowLeft, CheckCircle } from 'lucide-react';

export default function HelpGuidelines({ onBack }) {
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
          <h2 className="text-2xl font-bold text-slate-900">Grievance Redressal Guidelines</h2>
          <p className="text-xs text-slate-500 mt-1">
            Official instructions for students, faculty coordinators, and campus administration.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Student Anonymity Rules</h3>
          <ul className="space-y-2 text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Never include your roll number, room number, or personal cell in the description unless strictly required for physical room repair.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Save your <strong>Complaint ID</strong> safely (e.g. PRD-2026-000101). It is the only key to view updates.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Complaints are auto-routed to the department within seconds of submission.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Priority Escalation Matrices</h3>
          <ul className="space-y-2 text-slate-600">
            <li>
              <strong>Emergency:</strong> Electrical hazard, fire, medical urgency, acute health risk. Directly escalated to Directorate within 1 hour.
            </li>
            <li>
              <strong>Serious:</strong> Mess food contamination, water shortage &gt; 24h, laboratory breakdown. Target resolution: 48 hours.
            </li>
            <li>
              <strong>Moderate:</strong> Furniture repairs, academic timetable conflicts. Target: 3 to 5 days.
            </li>
            <li>
              <strong>Normal:</strong> General facility improvement suggestions and routine queries.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
