import React, { useState, useEffect } from 'react';
import { 
  Shield, Upload, CheckCircle2, Copy, Printer, ArrowRight, 
  AlertTriangle, AlertOctagon, Info, FileText, Calendar, MapPin, Building
} from 'lucide-react';
import { PriorityBadge } from './SharedUI';

export default function RaiseComplaint({ onTrackComplaint, onBack }) {
  // Form Steps: Step 1 (Category), Step 2 (Priority), Step 3 (Details)
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  
  const [category, setCategory] = useState('Hostel');
  const [priority, setPriority] = useState('Normal');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().substring(0, 10));
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/metadata')
      .then(res => res.json())
      .then(data => {
        if (data.categories) setCategories(data.categories);
        if (data.departments) {
          setDepartments(data.departments);
          setDepartment(data.departments[0]?.name || 'Hostel Department');
        }
      })
      .catch(console.error);
  }, []);

  // Update default department when category changes
  const handleCategoryChange = (selectedCat) => {
    setCategory(selectedCat);
    const match = categories.find(c => c.name === selectedCat);
    if (match && match.default_department) {
      setDepartment(match.default_department);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim()) {
      setError('Please provide both a complaint title and detailed description.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('category', category);
      formData.append('priority', priority);
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('department', department);
      formData.append('location', location.trim());
      formData.append('incident_date', incidentDate);
      if (file) {
        formData.append('attachment', file);
      }

      const res = await fetch('/api/complaints/submit', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to submit complaint.');
      } else {
        setSubmittedData(data);
        // Save to browser localStorage history
        const savedHistory = JSON.parse(localStorage.getItem('prathidhwani_history') || '[]');
        const updated = [
          {
            complaint_id: data.complaint_id,
            category: data.category,
            title: title.trim(),
            priority: data.priority,
            created_at: data.created_at,
            status: data.status
          },
          ...savedHistory.filter(h => h.complaint_id !== data.complaint_id)
        ];
        localStorage.setItem('prathidhwani_history', JSON.stringify(updated));
        localStorage.setItem('last_prathidhwani_complaint_id', data.complaint_id);
      }
    } catch (err) {
      setError('Network error occurred. Please verify backend server connectivity.');
    } finally {
      setLoading(false);
    }
  };

  const copyId = () => {
    if (submittedData?.complaint_id) {
      navigator.clipboard.writeText(submittedData.complaint_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  // SUCCESS CONFIRMATION VIEW (Section 5)
  if (submittedData) {
    return (
      <div className="max-w-2xl mx-auto my-8 bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-xl text-center">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
          Complaint Submitted Successfully
        </h2>
        <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
          Your grievance has been safely logged in the system. Identity parameters were omitted by design to guarantee 100% student privacy.
        </p>

        {/* Highlighted Complaint ID Box */}
        <div className="bg-slate-50 border-2 border-dashed border-blue-300 rounded-2xl p-6 mb-6">
          <span className="text-xs uppercase tracking-wider text-slate-500 font-bold block mb-1">
            Generated Complaint ID
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-blue-700 tracking-wider font-mono my-2 select-all">
            {submittedData.complaint_id}
          </div>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="text-xs text-slate-500">Status:</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
              {submittedData.status}
            </span>
          </div>
          <p className="text-xs text-rose-600 font-semibold mt-4">
            “Save your Complaint ID. You will need it to track your complaint.”
          </p>
        </div>

        {/* Buttons: Copy, Download/Print, Track */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={copyId}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all"
          >
            <Copy className="w-4 h-4 text-slate-500" />
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Complaint ID'}</span>
          </button>

          <button
            onClick={printReceipt}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Download / Print Receipt</span>
          </button>

          <button
            onClick={() => onTrackComplaint(submittedData.complaint_id)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md transition-all"
          >
            <span>Track Complaint</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 text-[11px] text-slate-400">
          Auto-dispatched to: <strong>{submittedData.department}</strong> • Priority: <strong>{submittedData.priority}</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Prominent Privacy Warning (Section 21) */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl shadow-sm">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-900">
            <strong className="block font-semibold mb-0.5">Important Student Privacy Message:</strong>
            “Your complaint will be processed anonymously. Your name and personal contact information will not be displayed with the complaint. Keep your Complaint ID safe to track its status.”
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm">
        <div className="border-b border-slate-100 pb-4 mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Raise Anonymous Complaint</h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete the 3-step form below. No student name, phone number or roll number will be saved.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* STEP 1: SELECT COMPLAINT CATEGORY */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">1</span>
              <h3 className="font-semibold text-sm text-slate-800">Select Complaint Category</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(categories.length > 0 ? categories.map(c => c.name) : ['Hostel', 'Academic', 'Mess', 'Faculty', 'Infrastructure', 'Other']).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                    category === cat
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* STEP 2: SELECT PRIORITY / TYPE */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">2</span>
              <h3 className="font-semibold text-sm text-slate-800">Select Complaint Priority / Urgency</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: 'Emergency', label: 'Emergency', color: 'border-rose-400 bg-rose-50 text-rose-800', desc: 'Threat to safety/critical hazard' },
                { id: 'Serious', label: 'Serious', color: 'border-amber-400 bg-amber-50 text-amber-800', desc: 'Severe disruption' },
                { id: 'Moderate', label: 'Moderate', color: 'border-blue-400 bg-blue-50 text-blue-800', desc: 'Standard issue' },
                { id: 'Normal', label: 'Normal', color: 'border-emerald-400 bg-emerald-50 text-emerald-800', desc: 'General request/inquiry' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriority(p.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    priority === p.id 
                      ? `${p.color} ring-2 ring-blue-500 shadow-sm` 
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-xs">{p.label}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* STEP 3: COMPLAINT DETAILS */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">3</span>
              <h3 className="font-semibold text-sm text-slate-800">Complaint Details</h3>
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Department / Authority
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.head_faculty || 'Department Head'})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Routed automatically based on category: {category}
              </p>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complaint Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief summary of the issue (e.g. Water shortage in block 2, classroom projector not working)"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Location & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Location (Block / Room / Hall)
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Omega Block, Floor 3, Room 314"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date of Incident / Problem
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="date"
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Detailed Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Complaint Description *
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide accurate, objective facts about the issue. Do NOT include your name, phone number, or any personal credentials here."
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Optional Image / File Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Optional Photograph or Supporting Document (Max 10MB)
              </label>
              <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-4 text-center cursor-pointer bg-slate-50 transition-colors">
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files[0] || null)}
                  accept="image/*,.pdf,.doc,.docx"
                />
                <label htmlFor="file-upload" className="cursor-pointer block">
                  <Upload className="w-6 h-6 mx-auto text-slate-400 mb-1" />
                  {file ? (
                    <span className="text-xs font-semibold text-blue-600 block">
                      Attached: {file.name} ({(file.size / 1024).toFixed(0)} KB)
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500 block">
                      Click to upload photos of physical damage, broken facilities, or documents
                    </span>
                  )}
                </label>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              <span>{loading ? 'Securing & Lodging...' : 'Submit Anonymous Complaint'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
