import React from 'react';
import { 
  Shield, AlertTriangle, Clock, AlertOctagon, CheckCircle2, Lock
} from 'lucide-react';

// Priority Badge Component (Maroon & Alert styling)
export const PriorityBadge = ({ priority }) => {
  const styles = {
    Emergency: 'bg-rose-100 text-rose-800 border-rose-300 ring-1 ring-rose-500 animate-pulse',
    Serious: 'bg-amber-100 text-amber-900 border-amber-300 ring-1 ring-amber-400',
    Moderate: 'bg-red-50 text-rgukt-800 border-red-200',
    Normal: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${styles[priority] || styles.Normal}`}>
      {priority === 'Emergency' && <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />}
      {priority === 'Serious' && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
      {priority}
    </span>
  );
};

// Status Badge Component
export const StatusBadge = ({ status }) => {
  const styles = {
    'Submitted': 'bg-slate-100 text-slate-700 border-slate-300',
    'Pending at Department': 'bg-amber-50 text-amber-800 border-amber-200',
    'Under Review': 'bg-rose-50 text-rgukt-800 border-rose-200',
    'Assigned': 'bg-yellow-50 text-amber-900 border-yellow-200',
    'Action in Progress': 'bg-blue-50 text-blue-800 border-blue-200',
    'Resolved': 'bg-emerald-50 text-emerald-800 border-emerald-300',
    'Rejected / Invalid': 'bg-rose-100 text-rose-800 border-rose-300',
    'Reopened': 'bg-purple-50 text-purple-800 border-purple-200'
  };

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'Resolved' ? 'bg-emerald-500' : status === 'Action in Progress' ? 'bg-blue-600' : 'bg-rgukt-700'}`} />
      {status}
    </span>
  );
};

// Privacy Guaranteed Notice Banner
export const PrivacyBanner = () => (
  <div className="bg-gradient-to-r from-rgukt-950 via-rgukt-900 to-slate-900 text-white px-4 py-3 rounded-2xl shadow-md border border-rgukt-800/60 mb-6 flex items-start sm:items-center gap-3">
    <div className="p-2 bg-rgukt-800/90 rounded-xl text-gold-300 shrink-0 border border-gold-400/30">
      <Shield className="w-5 h-5" />
    </div>
    <div className="text-xs sm:text-sm">
      <span className="font-semibold text-gold-300 block sm:inline mr-2">RGUKT RK Valley Privacy Protocol:</span>
      Your complaint is processed with strict cryptographic anonymity. Your name, phone number, and personal contact details will NEVER be attached or displayed.
    </div>
  </div>
);

// Dynamic Greeting Helper
export const getDynamicGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) {
    return {
      text: "Good Morning",
      subtext: "Welcome to RGUKT RK Valley's Grievance Redressal Portal",
      accent: "from-amber-500/20 via-rgukt-800/10 to-transparent",
      emoji: "🌅"
    };
  } else if (hour >= 12 && hour < 17) {
    return {
      text: "Good Afternoon",
      subtext: "Ready to assist you with secure, confidential campus problem resolution",
      accent: "from-orange-500/20 via-rgukt-800/10 to-transparent",
      emoji: "☀️"
    };
  } else if (hour >= 17 && hour < 21) {
    return {
      text: "Good Evening",
      subtext: "Your voice matters. Report campus issues safely and anonymously",
      accent: "from-rose-500/20 via-rgukt-900/20 to-transparent",
      emoji: "🌇"
    };
  } else {
    return {
      text: "Welcome to Prathidhwani",
      subtext: "24/7 Anonymous Student Grievance & Redressal Monitoring System",
      accent: "from-indigo-500/20 via-rgukt-950/30 to-transparent",
      emoji: "🌙"
    };
  }
};

// Timeline Workflow Component
export const StatusTimeline = ({ status, timeline = [], durationDays = 0 }) => {
  const allSteps = [
    { key: 'Submitted', label: 'Submitted' },
    { key: 'Pending at Department', label: 'Department Received' },
    { key: 'Under Review', label: 'Under Review' },
    { key: 'Assigned', label: 'Assigned to Faculty' },
    { key: 'Action in Progress', label: 'Action in Progress' },
    { key: 'Resolved', label: 'Resolved' }
  ];

  const getStepIndex = (st) => {
    if (st === 'Rejected / Invalid') return -1;
    const idx = allSteps.findIndex(s => s.key === st);
    return idx >= 0 ? idx : 0;
  };

  const currentIndex = getStepIndex(status);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h4 className="font-semibold text-slate-800 text-base">Complaint Lifecycle & Status</h4>
          <p className="text-xs text-slate-500 mt-0.5">Real-time status tracking and transparent progress</p>
        </div>
        <div className="inline-flex items-center gap-2 bg-slate-100 px-3.5 py-1.5 rounded-xl text-xs font-medium text-slate-700">
          <Clock className="w-3.5 h-3.5 text-rgukt-700" />
          <span>Complaint Duration: <strong className="text-rgukt-800">{durationDays} {durationDays === 1 ? 'day' : 'days'}</strong></span>
        </div>
      </div>

      {status === 'Rejected / Invalid' ? (
        <div className="my-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-800 text-sm">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          <div>This complaint has been flagged as <strong>Rejected / Invalid</strong> by the administrative committee.</div>
        </div>
      ) : (
        <div className="mt-6">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-2 relative">
            {allSteps.map((step, idx) => {
              const isPast = idx < currentIndex;
              const isCurrent = idx === currentIndex;
              return (
                <div key={step.key} className="flex flex-col items-center text-center p-2 rounded-lg transition-all">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-2 transition-all ${
                    isPast ? 'bg-emerald-600 text-white shadow-sm' :
                    isCurrent ? 'bg-rgukt-800 text-white ring-4 ring-rgukt-200 shadow-md animate-pulse' :
                    'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}>
                    {isPast ? '✓' : isCurrent ? '●' : '○'}
                  </div>
                  <span className={`text-xs font-medium ${isCurrent ? 'text-rgukt-800 font-bold' : isPast ? 'text-slate-800' : 'text-slate-400'}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detailed Action Updates Trail */}
      {timeline && timeline.length > 0 && (
        <div className="mt-8 pt-6 border-t border-slate-100">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Official Action Log & Timeline</h5>
          <div className="space-y-4">
            {timeline.map((item, idx) => (
              <div key={idx} className="relative pl-6 pb-4 last:pb-0 border-l-2 border-rgukt-300 last:border-l-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-rgukt-800 border-2 border-white" />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800 text-sm">{item.action}</span>
                  <span className="text-slate-400">{item.created_at}</span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                  <span className="bg-slate-100 px-2 py-0.5 rounded font-medium text-slate-600">{item.actor_role}</span>
                  {item.actor_department && <span>• {item.actor_department}</span>}
                </div>
                {item.notes && (
                  <p className="mt-2 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 text-slate-700">
                    "{item.notes}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
