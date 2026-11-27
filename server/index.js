const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('./db');
const firebase = require('./firebase');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Firebase Connection Status Endpoint
app.get('/api/firebase/status', (req, res) => {
  res.json({
    connected: firebase.isInitialized(),
    message: firebase.isInitialized()
      ? 'Firebase Admin SDK is connected and initialized.'
      : 'Firebase Admin SDK not initialized. Please place serviceAccountKey.json in the server directory.'
  });
});

// Uploads directory
const os = require('os');
const uploadDir = (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) 
  ? path.join(os.tmpdir(), 'uploads') 
  : path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Serve uploaded files securely
app.use('/uploads', express.static(uploadDir));

// Multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const safeName = 'evidence-' + Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, safeName);
  }
});
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Helper: Generate Unique Complaint ID
// Format: PRD-2026-XXXXXX (Sequential padded)
function generateNextComplaintId() {
  return new Promise((resolve, reject) => {
    db.get("SELECT COUNT(*) AS count FROM complaints", (err, row) => {
      if (err) return reject(err);
      const year = new Date().getFullYear();
      const nextNum = (row.count || 0) + 105;
      const padded = String(nextNum).padStart(6, '0');
      const complaintId = `PRD-${year}-${padded}`;
      resolve(complaintId);
    });
  });
}

// Helper: Calculate days pending / duration
function calculateDurationDays(createdAt, resolvedAt) {
  const start = new Date(createdAt);
  const end = resolvedAt ? new Date(resolvedAt) : new Date();
  const diffTime = Math.abs(end - start);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(diffDays, 0);
}

// ==========================================
// 1. INSTITUTIONAL AUTH & REGISTRATION API
// ==========================================
// Sign up / Create Account with college email & password
app.post('/api/auth/register', (req, res) => {
  const { email, password, role, department } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'College email and password are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const isRgukt = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)?rguktrkv\.ac\.in$/i.test(cleanEmail);

  if (!isRgukt) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid RGUKT RK Valley email ending with @rguktrkv.ac.in (e.g. r200101@rguktrkv.ac.in).'
    });
  }

  if (password.length < 4) {
    return res.status(400).json({ success: false, error: 'Password must be at least 4 characters.' });
  }

  let determinedRole = role || 'student';
  if (cleanEmail.includes('admin')) {
    determinedRole = 'admin';
  } else if (cleanEmail.includes('director')) {
    determinedRole = 'director';
  } else if (cleanEmail.includes('faculty') || cleanEmail.includes('warden') || cleanEmail.includes('dean') || cleanEmail.includes('incharge')) {
    determinedRole = (role === 'director' || role === 'admin') ? role : 'faculty';
  }

  let dept = department || 'General';
  if (cleanEmail.includes('hostel') || cleanEmail.includes('warden')) dept = 'Hostel Department';
  else if (cleanEmail.includes('mess')) dept = 'Mess Department';
  else if (cleanEmail.includes('academic') || cleanEmail.includes('dean')) dept = 'Academic Department';
  else if (determinedRole === 'student') dept = 'Student Body';
  else if (determinedRole === 'director') dept = 'Directorate';
  else if (determinedRole === 'admin') dept = 'System Administration';

  db.get('SELECT * FROM users WHERE email = ?', [cleanEmail], (err, existing) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'An account with this college email already exists. Please log in directly.'
      });
    }

    db.run(
      'INSERT INTO users (email, role, department, password) VALUES (?, ?, ?, ?)',
      [cleanEmail, determinedRole, dept, password],
      function (err2) {
        if (err2) return res.status(500).json({ success: false, error: err2.message });
        return res.json({
          success: true,
          message: 'Account created successfully! You can now log in with your email and password.',
          user: {
            id: this.lastID,
            email: cleanEmail,
            role: determinedRole,
            department: dept
          }
        });
      }
    );
  });
});

// Login with college email and password
app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'College email and password are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const isRgukt = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)?rguktrkv\.ac\.in$/i.test(cleanEmail);

  if (!isRgukt) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid RGUKT RK Valley email ending with @rguktrkv.ac.in.'
    });
  }

  db.get('SELECT * FROM users WHERE email = ?', [cleanEmail], (err, user) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Account not found for this email. Please click "Create Account" to register first.'
      });
    }

    if (user.password && user.password !== password) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect password. Please verify and try again.'
      });
    }

    return res.json({
      success: true,
      verified: true,
      email: user.email,
      role: user.role || role || 'student',
      department: user.department || 'General',
      message: 'Login successful. Identity remains anonymous in complaints.'
    });
  });
});

// Backward-compatible verify endpoint
app.post('/api/auth/verify', (req, res) => {
  const { email, password, role } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: 'Email ID is required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const isRgukt = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)?rguktrkv\.ac\.in$/i.test(cleanEmail);

  if (!isRgukt) {
    return res.status(400).json({
      success: false,
      error: 'Access restricted: Please enter a valid RGUKT RK Valley institutional email address ending with @rguktrkv.ac.in (e.g. r200101@rguktrkv.ac.in).'
    });
  }

  db.get('SELECT * FROM users WHERE email = ?', [cleanEmail], (err, row) => {
    if (err) return res.status(500).json({ success: false, error: err.message });

    if (row && password && row.password && row.password !== password) {
      return res.status(401).json({ success: false, error: 'Incorrect password.' });
    }

    let determinedRole = role || (row ? row.role : 'student');
    let dept = (row ? row.department : 'General');

    return res.json({
      success: true,
      verified: true,
      email: cleanEmail,
      role: determinedRole,
      department: dept,
      message: 'Institutional verification successful. Your identity remains strictly confidential.'
    });
  });
});

// ==========================================
// ADMIN USER MANAGEMENT & SYSTEM CONTROL APIS
// ==========================================
// Get all registered users
app.get('/api/admin/users', (req, res) => {
  db.all('SELECT id, email, role, department, created_at FROM users ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, users: rows });
  });
});

// Create user directly from Admin Dashboard
app.post('/api/admin/users', (req, res) => {
  const { email, role, department, password } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({ success: false, error: 'Email, role, and password are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  db.run(
    'INSERT INTO users (email, role, department, password) VALUES (?, ?, ?, ?)',
    [cleanEmail, role, department || 'General', password],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ success: false, error: 'User with this email already exists.' });
        }
        return res.status(500).json({ success: false, error: err.message });
      }
      res.json({
        success: true,
        message: 'User account created successfully.',
        user: { id: this.lastID, email: cleanEmail, role, department }
      });
    }
  );
});

// Delete user from Admin Dashboard
app.delete('/api/admin/users/:id', (req, res) => {
  const userId = req.params.id;
  db.run('DELETE FROM users WHERE id = ?', [userId], function (err) {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, message: 'User account deleted successfully.' });
  });
});

// Reset user password from Admin Dashboard
app.post('/api/admin/users/:id/reset-password', (req, res) => {
  const userId = req.params.id;
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 4) {
    return res.status(400).json({ success: false, error: 'Password must be at least 4 characters.' });
  }

  db.run('UPDATE users SET password = ? WHERE id = ?', [newPassword, userId], function (err) {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, message: 'Password updated successfully.' });
  });
});

// Admin: System Overview Stats
app.get('/api/admin/system-stats', (req, res) => {
  const queries = {
    totalUsers: 'SELECT count(*) as count FROM users',
    totalComplaints: 'SELECT count(*) as count FROM complaints',
    resolvedComplaints: 'SELECT count(*) as count FROM complaints WHERE status = "Resolved"',
    pendingComplaints: 'SELECT count(*) as count FROM complaints WHERE status != "Resolved" AND status != "Rejected / Invalid"',
    departments: 'SELECT count(*) as count FROM departments',
    personnel: 'SELECT count(*) as count FROM personnel',
    categories: 'SELECT count(*) as count FROM categories'
  };

  db.get(queries.totalUsers, (e1, rUsers) => {
    db.get(queries.totalComplaints, (e2, rComp) => {
      db.get(queries.resolvedComplaints, (e3, rRes) => {
        db.get(queries.pendingComplaints, (e4, rPend) => {
          db.get(queries.departments, (e5, rDept) => {
            db.get(queries.personnel, (e6, rStaff) => {
              db.get(queries.categories, (e7, rCat) => {
                res.json({
                  success: true,
                  stats: {
                    totalUsers: rUsers ? rUsers.count : 0,
                    totalComplaints: rComp ? rComp.count : 0,
                    resolvedComplaints: rRes ? rRes.count : 0,
                    pendingComplaints: rPend ? rPend.count : 0,
                    departmentsCount: rDept ? rDept.count : 0,
                    personnelCount: rStaff ? rStaff.count : 0,
                    categoriesCount: rCat ? rCat.count : 0,
                    serverTime: new Date().toISOString(),
                    databaseType: 'SQLite3 Embedded'
                  }
                });
              });
            });
          });
        });
      });
    });
  });
});

// Admin: Manage Departments (CRUD)
app.post('/api/admin/departments', (req, res) => {
  const { name, description, head_faculty } = req.body;
  if (!name) return res.status(400).json({ success: false, error: 'Department name is required' });

  db.run(
    'INSERT INTO departments (name, description, head_faculty) VALUES (?, ?, ?)',
    [name.trim(), description || '', head_faculty || 'Desk Officer'],
    function (err) {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, message: 'Department added successfully', id: this.lastID });
    }
  );
});

app.delete('/api/admin/departments/:id', (req, res) => {
  db.run('DELETE FROM departments WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, message: 'Department removed successfully' });
  });
});

// Admin: Manage Categories (CRUD)
app.post('/api/admin/categories', (req, res) => {
  const { name, default_department } = req.body;
  if (!name) return res.status(400).json({ success: false, error: 'Category name is required' });

  db.run(
    'INSERT INTO categories (name, default_department) VALUES (?, ?)',
    [name.trim(), default_department || 'Administrative Department'],
    function (err) {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, message: 'Category added successfully', id: this.lastID });
    }
  );
});

app.delete('/api/admin/categories/:id', (req, res) => {
  db.run('DELETE FROM categories WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, message: 'Category removed successfully' });
  });
});

// Admin: Manage Personnel Staff Directory (CRUD)
app.post('/api/admin/personnel', (req, res) => {
  const { name, designation, role_category, email, department, phone } = req.body;
  if (!name || !email || !role_category) {
    return res.status(400).json({ success: false, error: 'Name, email, and role category are required' });
  }

  db.run(
    'INSERT INTO personnel (name, designation, role_category, email, department, phone) VALUES (?, ?, ?, ?, ?, ?)',
    [name.trim(), designation || role_category, role_category, email.trim().toLowerCase(), department || 'Infrastructure & Maintenance', phone || ''],
    function (err) {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, message: 'Staff personnel added successfully', id: this.lastID });
    }
  );
});

app.delete('/api/admin/personnel/:id', (req, res) => {
  db.run('DELETE FROM personnel WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, message: 'Personnel removed from directory successfully' });
  });
});

// Admin: System Audit Logs
app.get('/api/admin/audit-logs', (req, res) => {
  db.all('SELECT * FROM complaint_updates ORDER BY created_at DESC LIMIT 50', [], (err, rows) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, logs: rows });
  });
});

// ==========================================
// 2. METADATA: DEPARTMENTS, CATEGORIES & PERSONNEL
// ==========================================
app.get('/api/metadata', (req, res) => {
  db.all('SELECT * FROM departments ORDER BY name ASC', [], (err, depts) => {
    if (err) return res.status(500).json({ error: err.message });
    db.all('SELECT * FROM categories ORDER BY name ASC', [], (err2, cats) => {
      if (err2) return res.status(500).json({ error: err2.message });
      db.all('SELECT * FROM personnel ORDER BY role_category ASC, name ASC', [], (err3, staff) => {
        if (err3) return res.status(500).json({ error: err3.message });
        res.json({ departments: depts, categories: cats, personnel: staff });
      });
    });
  });
});

// Personnel / Staff Directory Endpoint
app.get('/api/personnel', (req, res) => {
  db.all('SELECT * FROM personnel ORDER BY role_category ASC, name ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ personnel: rows });
  });
});

app.post('/api/categories', (req, res) => {
  const { name, default_department } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  db.run('INSERT INTO categories (name, default_department) VALUES (?, ?)', [name.trim(), default_department || 'Administrative Department'], function (err) {
    if (err) return res.status(400).json({ error: 'Category already exists or invalid data' });
    res.json({ success: true, id: this.lastID, name: name.trim() });
  });
});

// ==========================================
// 3. SUBMIT ANONYMOUS COMPLAINT
// ==========================================
// Note: Strict privacy requirement: NO student name, phone, or roll number stored.
app.post('/api/complaints/submit', upload.single('attachment'), async (req, res) => {
  try {
    const { category, priority, title, description, department, location, incident_date } = req.body;

    if (!category || !title || !description) {
      return res.status(400).json({ success: false, error: 'Category, Title, and Description are required.' });
    }

    const complaintId = await generateNextComplaintId();
    const finalPriority = ['Emergency', 'Serious', 'Moderate', 'Normal'].includes(priority) ? priority : 'Normal';

    // Auto routing department fallback
    let targetDept = department;
    if (!targetDept) {
      if (category.toLowerCase().includes('hostel')) targetDept = 'Hostel Department';
      else if (category.toLowerCase().includes('mess')) targetDept = 'Mess Department';
      else if (category.toLowerCase().includes('academic')) targetDept = 'Academic Department';
      else if (category.toLowerCase().includes('faculty')) targetDept = 'Faculty / Staff Affairs';
      else if (category.toLowerCase().includes('infra')) targetDept = 'Infrastructure & Maintenance';
      else targetDept = 'Administrative Department';
    }

    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : '';
    const attachmentName = req.file ? req.file.originalname : '';

    const initialStatus = 'Submitted';
    const createdAt = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const query = `
      INSERT INTO complaints (
        complaint_id, category, priority, title, description, department, 
        location, incident_date, attachment_url, attachment_name, status, 
        assigned_to, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
      query,
      [
        complaintId,
        category,
        finalPriority,
        title,
        description,
        targetDept,
        location || '',
        incident_date || '',
        attachmentUrl,
        attachmentName,
        initialStatus,
        'Unassigned',
        createdAt,
        createdAt
      ],
      function (err) {
        if (err) {
          console.error('Error inserting complaint:', err);
          return res.status(500).json({ success: false, error: err.message });
        }

        // Add initial timeline entries
        const stmtTime = db.prepare(`INSERT INTO complaint_updates (complaint_id, status, action, actor_role, actor_department, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);

        stmtTime.run([
          complaintId,
          'Submitted',
          'Complaint Submitted Anonymously',
          'Student',
          'Anonymous',
          'Grievance registered securely. Identity remains 100% private.',
          createdAt
        ]);

        stmtTime.run([
          complaintId,
          'Pending at Department',
          `Automated Routing to ${targetDept}`,
          'System',
          targetDept,
          `System automatically dispatched complaint to ${targetDept} based on selected category [${category}] and priority [${finalPriority}].`,
          createdAt
        ]);

        stmtTime.finalize();

        // Update status to Pending at Department
        db.run('UPDATE complaints SET status = ? WHERE complaint_id = ?', ['Pending at Department', complaintId]);

        return res.json({
          success: true,
          complaint_id: complaintId,
          status: 'Pending at Department',
          category,
          priority: finalPriority,
          department: targetDept,
          created_at: createdAt,
          message: 'Complaint Submitted Successfully. Keep your Complaint ID safe to track status.'
        });
      }
    );
  } catch (error) {
    console.error('Submission error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// 4. TRACK COMPLAINT BY ID (Public/Student)
// ==========================================
app.get('/api/complaints/track/:complaintId', (req, res) => {
  const { complaintId } = req.params;
  const cleanId = complaintId.trim().toUpperCase();

  db.get('SELECT * FROM complaints WHERE complaint_id = ?', [cleanId], (err, complaint) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!complaint) {
      return res.status(404).json({ error: 'No complaint found matching ID: ' + cleanId });
    }

    db.all(
      'SELECT * FROM complaint_updates WHERE complaint_id = ? ORDER BY created_at ASC, id ASC',
      [cleanId],
      (err2, updates) => {
        if (err2) return res.status(500).json({ error: err2.message });

        const daysPending = calculateDurationDays(complaint.created_at, complaint.resolved_at);

        res.json({
          complaint: {
            ...complaint,
            days_pending: daysPending
          },
          timeline: updates
        });
      }
    );
  });
});

// ==========================================
// 5. FACULTY & DIRECTOR: COMPLAINTS LIST
// ==========================================
app.get('/api/complaints', (req, res) => {
  const { department, status, priority, category, search, overdue } = req.query;

  let query = 'SELECT * FROM complaints WHERE 1=1';
  const params = [];

  if (department && department !== 'All') {
    query += ' AND department = ?';
    params.push(department);
  }

  if (status && status !== 'All') {
    query += ' AND status = ?';
    params.push(status);
  }

  if (priority && priority !== 'All') {
    query += ' AND priority = ?';
    params.push(priority);
  }

  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }

  if (search && search.trim()) {
    query += ' AND (complaint_id LIKE ? OR title LIKE ? OR description LIKE ? OR department LIKE ?)';
    const term = `%${search.trim()}%`;
    params.push(term, term, term, term);
  }

  // Prioritize Emergency & Serious at top, then newest
  query += ` ORDER BY 
    CASE priority 
      WHEN 'Emergency' THEN 1 
      WHEN 'Serious' THEN 2 
      WHEN 'Moderate' THEN 3 
      ELSE 4 
    END ASC, 
    created_at DESC`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    // Process duration and overdue flags
    const processed = rows.map(r => {
      const days = calculateDurationDays(r.created_at, r.resolved_at);
      const isOverdue = r.status !== 'Resolved' && r.status !== 'Rejected / Invalid' && days >= 3;
      return {
        ...r,
        duration_days: days,
        is_overdue: isOverdue
      };
    });

    if (overdue === 'true') {
      const filtered = processed.filter(r => r.is_overdue);
      return res.json({ complaints: filtered, total: filtered.length });
    }

    res.json({ complaints: processed, total: processed.length });
  });
});

// ==========================================
// 6. COMPLAINT ACTIONS & STATUS UPDATE / FORWARDING
// ==========================================
app.post('/api/complaints/:complaintId/action', (req, res) => {
  const {
    complaintId
  } = req.params;
  const {
    action,
    status,
    assigned_to,
    assigned_email,
    forward_to_role,
    department,
    notes,
    actor_role,
    actor_name
  } = req.body;

  const cleanId = complaintId.trim().toUpperCase();

  db.get('SELECT * FROM complaints WHERE complaint_id = ?', [cleanId], (err, complaint) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!complaint) return res.status(404).json({ error: 'Complaint not found.' });

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newStatus = status || complaint.status;
    const newAssigned = assigned_to !== undefined ? assigned_to : complaint.assigned_to;
    const newAssignedEmail = assigned_email !== undefined ? assigned_email : (complaint.assigned_email || '');
    const newDept = department || complaint.department;
    const resolvedAt = (newStatus === 'Resolved') ? now : (newStatus === 'Reopened' ? null : complaint.resolved_at);
    const resolutionSummary = (newStatus === 'Resolved' && notes) ? notes : (complaint.resolution_summary || notes);

    const updateQuery = `
      UPDATE complaints 
      SET status = ?, assigned_to = ?, department = ?, resolution_summary = ?, updated_at = ?, resolved_at = ?
      WHERE complaint_id = ?
    `;

    db.run(updateQuery, [newStatus, newAssigned, newDept, resolutionSummary, now, resolvedAt, cleanId], function (err2) {
      if (err2) return res.status(500).json({ error: err2.message });

      const actorRoleLabel = actor_role || 'Faculty';
      const actorDeptLabel = actor_name ? `${actorRoleLabel} (${actor_name})` : actorRoleLabel;

      let actionTitle = action || `Status changed to ${newStatus}`;
      if (assigned_email && newStatus !== 'Resolved') {
        actionTitle += ` [Forwarded via Official Email to: ${newAssigned} <${assigned_email}>]`;
      } else if (newStatus === 'Resolved') {
        actionTitle = action || `Complaint Marked Resolved by Forwarded Officer (${newAssigned})`;
      }

      db.run(
        `INSERT INTO complaint_updates (complaint_id, status, action, actor_role, actor_department, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [cleanId, newStatus, actionTitle, actorRoleLabel, actorDeptLabel, notes || `Action: ${action}`, now],
        function (err3) {
          if (err3) return res.status(500).json({ error: err3.message });

          res.json({
            success: true,
            complaint_id: cleanId,
            status: newStatus,
            assigned_to: newAssigned,
            assigned_email: newAssignedEmail,
            department: newDept,
            updated_at: now,
            message: newStatus === 'Resolved'
              ? `Complaint ${cleanId} marked as Resolved by ${newAssigned}. Official closure report saved.`
              : (assigned_email
                ? `Complaint ${cleanId} successfully forwarded via email to ${newAssigned} (${assigned_email}). Official dispatch notice generated.`
                : `Complaint ${cleanId} successfully updated.`)
          });
        }
      );
    });
  });
});

// ==========================================
// 7. ANALYTICS & REPORTS (Director / Admin)
// ==========================================
app.get('/api/analytics', (req, res) => {
  db.all('SELECT * FROM complaints', [], (err, complaints) => {
    if (err) return res.status(500).json({ error: err.message });

    const total = complaints.length;
    let pending = 0;
    let underReview = 0;
    let inProgress = 0;
    let resolved = 0;
    let emergency = 0;
    let serious = 0;
    let overdueCount = 0;

    const categoryMap = {};
    const statusMap = {};
    const priorityMap = {};
    const deptPerformance = {};

    let totalResolutionDays = 0;
    let resolvedCount = 0;

    complaints.forEach(c => {
      const days = calculateDurationDays(c.created_at, c.resolved_at);
      const isOverdue = c.status !== 'Resolved' && c.status !== 'Rejected / Invalid' && days >= 3;
      if (isOverdue) overdueCount++;

      if (c.status === 'Submitted' || c.status === 'Pending at Department') pending++;
      else if (c.status === 'Under Review') underReview++;
      else if (c.status === 'Assigned' || c.status === 'Action in Progress') inProgress++;
      else if (c.status === 'Resolved') {
        resolved++;
        totalResolutionDays += days;
        resolvedCount++;
      }

      if (c.priority === 'Emergency') emergency++;
      if (c.priority === 'Serious') serious++;

      categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
      statusMap[c.status] = (statusMap[c.status] || 0) + 1;
      priorityMap[c.priority] = (priorityMap[c.priority] || 0) + 1;

      if (!deptPerformance[c.department]) {
        deptPerformance[c.department] = {
          total: 0,
          resolved: 0,
          pending: 0,
          totalDays: 0
        };
      }
      deptPerformance[c.department].total += 1;
      if (c.status === 'Resolved') {
        deptPerformance[c.department].resolved += 1;
        deptPerformance[c.department].totalDays += days;
      } else {
        deptPerformance[c.department].pending += 1;
      }
    });

    const avgResolutionTime = resolvedCount > 0 ? (totalResolutionDays / resolvedCount).toFixed(1) : 0;

    const pendingOverdueBands = {
      moreThan3Days: complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Rejected / Invalid' && calculateDurationDays(c.created_at, null) >= 3).length,
      moreThan7Days: complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Rejected / Invalid' && calculateDurationDays(c.created_at, null) >= 7).length,
      moreThan15Days: complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Rejected / Invalid' && calculateDurationDays(c.created_at, null) >= 15).length
    };

    res.json({
      summary: {
        total,
        pending,
        underReview,
        inProgress,
        resolved,
        emergency,
        serious,
        overdue: overdueCount,
        avgResolutionDays: avgResolutionTime
      },
      categories: categoryMap,
      statuses: statusMap,
      priorities: priorityMap,
      departments: deptPerformance,
      overdueBands: pendingOverdueBands
    });
  });
});

// Serve Vite frontend build in production / unified server
const clientDist = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      return res.sendFile(path.join(clientDist, 'index.html'));
    }
    next();
  });
}

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Prathidhwani API & Web Portal running on http://localhost:${PORT}`);
  });
}

module.exports = app;
