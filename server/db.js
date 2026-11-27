const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const os = require('os');
const fs = require('fs');
// On serverless environments (like Vercel AWS Lambda), write to writable /tmp
const isServerless = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME;
const dbDir = isServerless ? os.tmpdir() : __dirname;
const dbPath = path.join(dbDir, 'prathidhwani.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Institutional Users table (Email verification only)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT,
      name TEXT,
      role TEXT NOT NULL, -- 'student', 'faculty', 'director'
      department TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);


  // Migration for password column if table existed without it
  db.run("ALTER TABLE users ADD COLUMN password TEXT", (err) => {});
  db.run("ALTER TABLE users ADD COLUMN name TEXT", (err) => {});

  // Departments table
  db.run(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      head_faculty TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Categories table (Admins can add more)
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      default_department TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Complaints table (STRICT ANONYMITY: NO student name, phone, or roll number stored)
  db.run(`
    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL, -- 'Emergency', 'Serious', 'Moderate', 'Normal'
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      department TEXT NOT NULL,
      location TEXT,
      incident_date TEXT,
      attachment_url TEXT,
      attachment_name TEXT,
      status TEXT NOT NULL DEFAULT 'Submitted',
      assigned_to TEXT DEFAULT 'Unassigned',
      resolution_summary TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME
    )
  `);

  // Complaint Timeline / Updates history
  db.run(`
    CREATE TABLE IF NOT EXISTS complaint_updates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT NOT NULL,
      status TEXT NOT NULL,
      action TEXT NOT NULL,
      actor_role TEXT NOT NULL, -- 'Student', 'Faculty', 'Director', 'System'
      actor_department TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE
    )
  `);

  // Audit Logs (for security & transparency without exposing student anonymity)
  db.run(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      details TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Initialize seed departments
  const defaultDepartments = [
    ['Hostel Department', 'Oversees hostel maintenance, allotment, hygiene, and room facilities', 'Dr. Ramesh Kumar (Warden)'],
    ['Academic Department', 'Academic schedules, exams, grade inquiries, and classroom facilities', 'Prof. Sunita Reddy (Dean Academics)'],
    ['Mess Department', 'Campus dining halls, food quality inspection, and catering', 'Mr. V. Satyanarayana (Mess In-Charge)'],
    ['Faculty / Staff Affairs', 'Faculty coordination, lecture arrangements, student grievances regarding instruction', 'Prof. K. Venkatesh'],
    ['Infrastructure & Maintenance', 'Water, power, campus roads, internet, AC and electrical fixtures', 'Er. M. Praveen (Executive Engineer)'],
    ['Administrative Department', 'Fee clearance, scholarship certificates, library cards and general operations', 'Dr. S. R. Sharma (Director Office)']
  ];

  const stmtDept = db.prepare(`INSERT OR IGNORE INTO departments (name, description, head_faculty) VALUES (?, ?, ?)`);
  defaultDepartments.forEach(dept => stmtDept.run(dept));
  stmtDept.finalize();

  // Initialize seed categories
  const defaultCategories = [
    ['Hostel', 'Hostel Department'],
    ['Academic', 'Academic Department'],
    ['Mess', 'Mess Department'],
    ['Faculty', 'Faculty / Staff Affairs'],
    ['Infrastructure', 'Infrastructure & Maintenance'],
    ['Other', 'Administrative Department']
  ];

  const stmtCat = db.prepare(`INSERT OR IGNORE INTO categories (name, default_department) VALUES (?, ?)`);
  defaultCategories.forEach(cat => stmtCat.run(cat));
  stmtCat.finalize();

  // Seed institutional verified demo accounts for RGUKT RK Valley
  const seedUsers = [
    ['student.demo@rguktrkv.ac.in', 'student', 'Student Body'],
    ['warden.hostel@rguktrkv.ac.in', 'faculty', 'Hostel Department'],
    ['faculty.academic@rguktrkv.ac.in', 'faculty', 'Academic Department'],
    ['incharge.mess@rguktrkv.ac.in', 'faculty', 'Mess Department'],
    ['director@rguktrkv.ac.in', 'director', 'Directorate'],
    ['admin@rguktrkv.ac.in', 'admin', 'System Administration']
  ];
  const stmtUser = db.prepare(`INSERT OR IGNORE INTO users (email, role, department) VALUES (?, ?, ?)`);
  seedUsers.forEach(u => stmtUser.run(u));
  stmtUser.finalize();

  // Seed realistic DEMO complaints requested by user
  const demoComplaints = [
    {
      complaint_id: 'PRD-2026-000101',
      category: 'Hostel',
      priority: 'Serious',
      title: 'Water supply interruption in Omega Block - Floor 3',
      description: 'The drinking water dispenser and bathroom lines on floor 3 have had no pressure for the last 48 hours. Multiple rooms affected.',
      department: 'Hostel Department',
      location: 'Omega Hostel Block, 3rd Floor',
      incident_date: '2026-11-25',
      attachment_url: '',
      attachment_name: '',
      status: 'Under Review',
      assigned_to: 'Hostel Department (Warden Desk)',
      resolution_summary: '',
      created_at: '2026-11-25 10:15:00',
      updated_at: '2026-11-26 14:30:00',
      resolved_at: null,
      timeline: [
        { status: 'Submitted', action: 'Complaint Submitted Anonymously', actor_role: 'Student', actor_department: 'Anonymous', notes: 'Complaint lodged securely through Prathidhwani portal.', created_at: '2026-11-25 10:15:00' },
        { status: 'Pending at Department', action: 'Automated Routing', actor_role: 'System', actor_department: 'Hostel Department', notes: 'Routed based on category Hostel.', created_at: '2026-11-25 10:16:00' },
        { status: 'Under Review', action: 'Review Started', actor_role: 'Faculty', actor_department: 'Hostel Department', notes: 'Plumbing contractor notified to inspect the booster pump.', created_at: '2026-11-26 14:30:00' }
      ]
    },
    {
      complaint_id: 'PRD-2026-000102',
      category: 'Mess',
      priority: 'Moderate',
      title: 'Inconsistent hygiene and utensil cleanliness in Dining Hall 2',
      description: 'Plates and tumblers were observed to have residual oil spots during dinner service. Please ensure steam sterilization.',
      department: 'Mess Department',
      location: 'South Campus Dining Hall 2',
      incident_date: '2026-11-22',
      attachment_url: '',
      attachment_name: '',
      status: 'Resolved',
      assigned_to: 'Mr. V. Satyanarayana (Mess In-Charge)',
      resolution_summary: 'Mess inspection completed. The issue has been addressed with the catering contractor, who installed high-temp wash sprayers and replaced worn wash scrubbers.',
      created_at: '2026-11-22 19:40:00',
      updated_at: '2026-11-24 16:00:00',
      resolved_at: '2026-11-24 16:00:00',
      timeline: [
        { status: 'Submitted', action: 'Complaint Submitted Anonymously', actor_role: 'Student', actor_department: 'Anonymous', notes: 'Submitted by verified RGUKT student anonymously.', created_at: '2026-11-22 19:40:00' },
        { status: 'Assigned', action: 'Assigned to Mess In-Charge', actor_role: 'Director', actor_department: 'Mess Department', notes: 'Forwarded for surprise hygiene verification.', created_at: '2026-11-23 09:00:00' },
        { status: 'Action in Progress', action: 'Catering Audit Conducted', actor_role: 'Faculty', actor_department: 'Mess Department', notes: 'Inspected dishwasher machines and dish drying racks.', created_at: '2026-11-23 15:30:00' },
        { status: 'Resolved', action: 'Corrective Action Finalized', actor_role: 'Faculty', actor_department: 'Mess Department', notes: 'Mess inspection completed. The issue has been addressed with the catering contractor.', created_at: '2026-11-24 16:00:00' }
      ]
    },
    {
      complaint_id: 'PRD-2026-000103',
      category: 'Academic',
      priority: 'Normal',
      title: 'Request for extended library reference section hours before midterms',
      description: 'The reference section currently closes at 8:00 PM. We request keeping it open until 11:00 PM during midterm preparation weeks.',
      department: 'Academic Department',
      location: 'Central Digital Library',
      incident_date: '2026-11-26',
      attachment_url: '',
      attachment_name: '',
      status: 'Pending at Department',
      assigned_to: 'Unassigned',
      resolution_summary: '',
      created_at: '2026-11-26 11:20:00',
      updated_at: '2026-11-26 11:20:00',
      resolved_at: null,
      timeline: [
        { status: 'Submitted', action: 'Complaint Submitted Anonymously', actor_role: 'Student', actor_department: 'Anonymous', notes: 'Request lodged via student portal.', created_at: '2026-11-26 11:20:00' },
        { status: 'Pending at Department', action: 'Awaiting Dean Review', actor_role: 'System', actor_department: 'Academic Department', notes: 'Routed to Academic Section.', created_at: '2026-11-26 11:21:00' }
      ]
    },
    {
      complaint_id: 'PRD-2026-000104',
      category: 'Faculty',
      priority: 'Emergency',
      title: 'Lab projector and electrical short circuit hazard in Computer Lab 4',
      description: 'Sparking noticed from the overhead projector socket near Row 3. Strong electrical smell; students had to evacuate the corner.',
      department: 'Infrastructure & Maintenance',
      location: 'AB-2 Computer Lab 4',
      incident_date: '2026-11-27',
      attachment_url: '',
      attachment_name: '',
      status: 'Action in Progress',
      assigned_to: 'Er. M. Praveen (Executive Engineer)',
      resolution_summary: '',
      created_at: '2026-11-27 09:30:00',
      updated_at: '2026-11-27 10:45:00',
      resolved_at: null,
      timeline: [
        { status: 'Submitted', action: 'Emergency Complaint Submitted', actor_role: 'Student', actor_department: 'Anonymous', notes: 'High priority safety incident reported.', created_at: '2026-11-27 09:30:00' },
        { status: 'Assigned', action: 'Director Urgent Escalation', actor_role: 'Director', actor_department: 'Infrastructure & Maintenance', notes: 'Immediately assigned to Electrical Maintenance.', created_at: '2026-11-27 09:45:00' },
        { status: 'Action in Progress', action: 'Electricians Dispatched', actor_role: 'Faculty', actor_department: 'Infrastructure & Maintenance', notes: 'Power isolate breaker tripped safely. Replacement socket unit under installation.', created_at: '2026-11-27 10:45:00' }
      ]
    }
  ];

  demoComplaints.forEach(item => {
    db.get('SELECT id FROM complaints WHERE complaint_id = ?', [item.complaint_id], (err, row) => {
      if (!row) {
        db.run(
          `INSERT INTO complaints 
            (complaint_id, category, priority, title, description, department, location, incident_date, attachment_url, attachment_name, status, assigned_to, resolution_summary, created_at, updated_at, resolved_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [item.complaint_id, item.category, item.priority, item.title, item.description, item.department, item.location, item.incident_date, item.attachment_url, item.attachment_name, item.status, item.assigned_to, item.resolution_summary, item.created_at, item.updated_at, item.resolved_at],
          function(err2) {
            if (!err2 && item.timeline) {
              const stmtTime = db.prepare(`INSERT INTO complaint_updates (complaint_id, status, action, actor_role, actor_department, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);
              item.timeline.forEach(t => stmtTime.run([item.complaint_id, t.status, t.action, t.actor_role, t.actor_department, t.notes, t.created_at]));
              stmtTime.finalize();
            }
          }
        );
      }
    });
  });
});

module.exports = db;
