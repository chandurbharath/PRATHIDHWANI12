# Prathidhwani – Anonymous Complaint Management System for RGUKT

Prathidhwani is a modern, secure, and responsive web application engineered for Rajiv Gandhi University of Knowledge Technologies (RGUKT) students, faculty, and administrators. It empowers students to voice campus-related issues with **cryptographic anonymity** while providing departments and the Directorate with comprehensive resolution, tracking, and analytics tools.

---

## 🌟 Key Features

### 1. Welcome & Institutional Verification
- **Branding**: "Prathidhwani – Your Voice, Your Identity Protected."
- **Three Core Portals**: Student, Faculty, and Director / Administrator.
- **Institutional Domain Gate**: Accepts `@rgukt.ac.in` and campus subdomains (`@*.rgukt.ac.in`).
- **Privacy Barrier**: User email is validated solely to establish authorization. Personal details are **never stored with complaints** or displayed publicly.

### 2. Student Portal & Anonymity Architecture
- **No Personal Fields**: The complaint form strictly omits student name, phone number, personal email, and roll number.
- **3-Step Complaint Flow**:
  1. *Category*: Hostel, Academic, Mess, Faculty, Infrastructure, Other (customizable).
  2. *Priority*: Emergency, Serious, Moderate, Normal (with visual indicators).
  3. *Details*: Title, description, relevant department, location, incident date, and optional photo/file attachment.
- **Unique Complaint ID Generation**: Generates collision-free IDs (e.g., `PRD-2026-000101`).
- **Confirmation & Receipt**: One-click Copy Complaint ID, Print/Download receipt, and direct tracking link.
- **Complaint History**: Client-side storage of submitted IDs for fast access without account tracking.

### 3. Tracking System & Visual Timeline
- **Public / Student Lookup**: Search any complaint by its unique ID.
- **Full Transparency**: Displays category, priority, department, duration in days, faculty responses, and official resolution summaries.
- **Visual Status Progression**:
  `Submitted` → `Department Received` → `Under Review` → `Assigned to Faculty` → `Action in Progress` → `Resolved` (with support for `Rejected / Invalid` and `Reopened`).

### 4. Faculty & Departmental Portal
- **Overview Metrics**: Total, New Received, Pending Review, In Progress, Resolved, and Overdue (3+ days).
- **Search & Filtering**: Filter by department, status, priority, or search keywords.
- **Emergency Escalation**: Emergency and serious grievances automatically appear at the top.
- **Grievance Actions**:
  - Accept Complaint
  - Assign to Faculty / Officer
  - Mark Under Review
  - Start Action / Investigation
  - Add Official Progress Update
  - Resolve Complaint (with closure summary)
  - Reject / Reopen Complaint

### 5. Director & Administrative Oversight
- **Directorate KPI Cards**: Total, Pending, Under Review, In Progress, Resolved, Emergency, Serious, and Overdue.
- **Department-wise Breakdown**: Live grievance counts and pending tallies across Hostel, Mess, Academics, Infrastructure, etc.
- **Long Pending Escalations**: Automatic detection of complaints pending for >3 days, >7 days, and >15 days.
- **Assignment System**: Director can reassign any complaint to specific officers with executive directives.
- **Analytics & Graphs**:
  - Complaints by Category
  - Complaints by Status
  - Complaints by Priority
  - Campus Resolution SLA (Average resolution time and redressal percentage)
- **Category Management**: Administrator can add new grievance categories on the fly.

---

## 🛠 Tech Stack

- **Backend**: Node.js & Express REST API with `multer` for secure attachments.
- **Database**: SQLite3 (`prathidhwani.db`) with relational schemas for users, departments, categories, complaints, timeline updates, and audit logs.
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React icons.
- **Port**: `http://localhost:5000` (Unified production build serving API and React UI).

---

## 🚀 Running the Application

### Start Backend & Frontend:
```bash
cd /home/chandur-bharath/Documents/problems/server
node index.js
```
The application will be live at: **`http://localhost:5000`**

### Demo Institutional Accounts:
- **Student**: `student.demo@rgukt.ac.in`
- **Faculty (Hostel)**: `warden.hostel@rgukt.ac.in`
- **Faculty (Mess)**: `incharge.mess@rgukt.ac.in`
- **Director / Admin**: `director@rgukt.ac.in`

### Seed Demo Complaints:
- `PRD-2026-000101`: Hostel | Serious | Under Review
- `PRD-2026-000102`: Mess | Moderate | Resolved
- `PRD-2026-000103`: Academic | Normal | Pending at Department
- `PRD-2026-000104`: Faculty | Emergency | Action in Progress
