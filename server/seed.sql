BEGIN TRANSACTION;
CREATE TABLE audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      details TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
CREATE TABLE categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      default_department TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
INSERT INTO "categories" VALUES(1,'Hostel','Hostel Department','2026-11-27 10:14:57');
INSERT INTO "categories" VALUES(2,'Academic','Academic Department','2026-11-27 10:14:58');
INSERT INTO "categories" VALUES(3,'Mess','Mess Department','2026-11-27 10:14:58');
INSERT INTO "categories" VALUES(4,'Faculty','Faculty / Staff Affairs','2026-11-27 10:14:59');
INSERT INTO "categories" VALUES(5,'Infrastructure','Infrastructure & Maintenance','2026-11-27 10:14:59');
INSERT INTO "categories" VALUES(6,'Other','Administrative Department','2026-11-27 10:15:00');
CREATE TABLE complaint_updates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT NOT NULL,
      status TEXT NOT NULL,
      action TEXT NOT NULL,
      actor_role TEXT NOT NULL, -- 'Student', 'Faculty', 'Director', 'System'
      actor_department TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE
    );
INSERT INTO "complaint_updates" VALUES(1,'PRD-2026-000109','Submitted','Complaint Submitted Anonymously','Student','Anonymous','Grievance registered securely. Identity remains 100% private.','2026-11-27 10:24:22');
INSERT INTO "complaint_updates" VALUES(2,'PRD-2026-000109','Pending at Department','Automated Routing to Mess Department','System','Mess Department','System automatically dispatched complaint to Mess Department based on selected category [Mess] and priority [Serious].','2026-11-27 10:24:22');
INSERT INTO "complaint_updates" VALUES(3,'PRD-2026-000109','Action in Progress','Mess Committee Notified and Maintenance Scheduled','Faculty','Faculty (Mess Department Desk)','Filter unit replacement requested from stores; delivery expected by evening.','2026-11-27 10:24:23');
INSERT INTO "complaint_updates" VALUES(4,'PRD-2026-000110','Submitted','Complaint Submitted Anonymously','Student','Anonymous','Grievance registered securely. Identity remains 100% private.','2026-11-27 10:42:25');
INSERT INTO "complaint_updates" VALUES(5,'PRD-2026-000110','Pending at Department','Automated Routing to Mess Department','System','Mess Department','System automatically dispatched complaint to Mess Department based on selected category [Mess] and priority [Serious].','2026-11-27 10:42:25');
INSERT INTO "complaint_updates" VALUES(6,'PRD-2026-000101','Under Review','Add Status Update','Faculty','Faculty (Hostel Department)','thhaghdghdf i dont happen again','2026-11-27 10:44:46');
INSERT INTO "complaint_updates" VALUES(7,'PRD-2026-000101','Under Review','Add Status Update','Faculty','Faculty (Hostel Department)','Official faculty update logged: Add Status Update','2026-11-27 10:44:51');
INSERT INTO "complaint_updates" VALUES(8,'PRD-2026-000101','Resolved','Issue Fully Resolved','Faculty','Faculty (Hostel Department)','Official faculty update logged: Issue Fully Resolved','2026-11-27 10:45:11');
INSERT INTO "complaint_updates" VALUES(9,'PRD-2026-000101','Resolved','Add Status Update','Faculty','Faculty (Hostel Department)','ioijuij','2026-11-27 11:05:22');
INSERT INTO "complaint_updates" VALUES(10,'PRD-2026-000101','Resolved','Add Status Update','Faculty','Faculty (Hostel Department)','Official faculty update logged: Add Status Update','2026-11-27 11:05:25');
INSERT INTO "complaint_updates" VALUES(11,'PRD-2026-000101','Action in Progress','On-ground Investigation Started','Faculty','Faculty (Hostel Department)','Official faculty update logged: On-ground Investigation Started','2026-11-27 11:05:36');
INSERT INTO "complaint_updates" VALUES(12,'PRD-2026-000101','Under Review','Complaint Accepted at Department','Faculty','Faculty (Hostel Department)','Official faculty update logged: Complaint Accepted at Department','2026-11-27 11:05:39');
INSERT INTO "complaint_updates" VALUES(13,'PRD-2026-000101','Rejected / Invalid','Complaint Rejected as Invalid','Faculty','Faculty (Hostel Department)','Official faculty update logged: Complaint Rejected as Invalid','2026-11-27 11:05:49');
INSERT INTO "complaint_updates" VALUES(14,'PRD-2026-000111','Submitted','Complaint Submitted Anonymously','Student','Anonymous','Grievance registered securely. Identity remains 100% private.','2026-11-27 11:07:18');
INSERT INTO "complaint_updates" VALUES(15,'PRD-2026-000111','Pending at Department','Automated Routing to Academic Department','System','Academic Department','System automatically dispatched complaint to Academic Department based on selected category [Hostel] and priority [Normal].','2026-11-27 11:07:18');
INSERT INTO "complaint_updates" VALUES(16,'PRD-2026-000101','Rejected / Invalid','Add Status Update','Faculty','Faculty (Hostel Department)','auiweuy','2026-11-27 11:07:58');
INSERT INTO "complaint_updates" VALUES(17,'PRD-2026-000112','Submitted','Complaint Submitted Anonymously','Student','Anonymous','Grievance registered securely. Identity remains 100% private.','2026-11-27 11:14:25');
INSERT INTO "complaint_updates" VALUES(18,'PRD-2026-000112','Pending at Department','Automated Routing to Academic Department','System','Academic Department','System automatically dispatched complaint to Academic Department based on selected category [Hostel] and priority [Moderate].','2026-11-27 11:14:25');
INSERT INTO "complaint_updates" VALUES(19,'PRD-2026-000113','Submitted','Complaint Submitted Anonymously','Student','Anonymous','Grievance registered securely. Identity remains 100% private.','2026-11-27 11:18:16');
INSERT INTO "complaint_updates" VALUES(20,'PRD-2026-000113','Pending at Department','Automated Routing to Academic Department','System','Academic Department','System automatically dispatched complaint to Academic Department based on selected category [Academic] and priority [Emergency].','2026-11-27 11:18:16');
INSERT INTO "complaint_updates" VALUES(21,'PRD-2026-000101','Rejected / Invalid','Add Status Update','Faculty','Faculty (Hostel Department)','ai we aee orkoing','2026-11-27 11:20:06');
INSERT INTO "complaint_updates" VALUES(22,'PRD-2026-000101','Action in Progress','On-ground Investigation Started','Faculty','Faculty (Hostel Department)','Official faculty update logged: On-ground Investigation Started','2026-11-27 11:20:19');
INSERT INTO "complaint_updates" VALUES(23,'PRD-2026-000101','Under Review','Complaint Accepted at Department','Faculty','Faculty (Hostel Department)','Official faculty update logged: Complaint Accepted at Department','2026-11-27 11:20:21');
INSERT INTO "complaint_updates" VALUES(24,'PRD-2026-000101','Action in Progress','On-ground Investigation Started','Faculty','Faculty (Hostel Department)','Official faculty update logged: On-ground Investigation Started','2026-11-27 11:21:06');
INSERT INTO "complaint_updates" VALUES(25,'PRD-2026-000101','Under Review','Complaint Accepted at Department','Faculty','Faculty (Hostel Department)','Official faculty update logged: Complaint Accepted at Department','2026-11-27 11:21:09');
INSERT INTO "complaint_updates" VALUES(26,'PRD-2026-000101','Reopened','Case Reopened for Further Verification','Faculty','Faculty (Hostel Department)','Official faculty update logged: Case Reopened for Further Verification','2026-11-27 11:21:11');
INSERT INTO "complaint_updates" VALUES(27,'PRD-2026-000101','Reopened','Case Reopened for Further Verification','Faculty','Faculty (Hostel Department)','Official faculty update logged: Case Reopened for Further Verification','2026-11-27 11:21:12');
INSERT INTO "complaint_updates" VALUES(28,'PRD-2026-000101','Reopened','Case Reopened for Further Verification','Faculty','Faculty (Hostel Department)','Official faculty update logged: Case Reopened for Further Verification','2026-11-27 11:21:14');
INSERT INTO "complaint_updates" VALUES(29,'PRD-2026-000101','Under Review','Complaint Accepted at Department','Faculty','Faculty (Hostel Department)','Official faculty update logged: Complaint Accepted at Department','2026-11-27 11:21:15');
INSERT INTO "complaint_updates" VALUES(30,'PRD-2026-000101','Resolved','Issue Fully Resolved','Faculty','Faculty (Hostel Department)','Official faculty update logged: Issue Fully Resolved','2026-11-27 11:23:35');
INSERT INTO "complaint_updates" VALUES(31,'PRD-2026-000114','Submitted','Complaint Submitted Anonymously','Student','Anonymous','Grievance registered securely. Identity remains 100% private.','2026-11-27 11:27:35');
INSERT INTO "complaint_updates" VALUES(32,'PRD-2026-000114','Pending at Department','Automated Routing to Academic Department','System','Academic Department','System automatically dispatched complaint to Academic Department based on selected category [Hostel] and priority [Normal].','2026-11-27 11:27:35');
INSERT INTO "complaint_updates" VALUES(33,'PRD-2026-000115','Submitted','Complaint Submitted Anonymously','Student','Anonymous','Grievance registered securely. Identity remains 100% private.','2026-11-27 11:28:47');
INSERT INTO "complaint_updates" VALUES(34,'PRD-2026-000115','Pending at Department','Automated Routing to Hostel Department','System','Hostel Department','System automatically dispatched complaint to Hostel Department based on selected category [Hostel] and priority [Normal].','2026-11-27 11:28:47');
INSERT INTO "complaint_updates" VALUES(35,'PRD-2026-000115','Under Review','Complaint Accepted at Department','Faculty','Faculty (Hostel Department)','Official faculty update logged: Complaint Accepted at Department','2026-11-27 11:29:28');
INSERT INTO "complaint_updates" VALUES(36,'PRD-2026-000115','Action in Progress','On-ground Investigation Started','Faculty','Faculty (Hostel Department)','Official faculty update logged: On-ground Investigation Started','2026-11-27 11:29:50');
INSERT INTO "complaint_updates" VALUES(37,'PRD-2026-000115','Reopened','Case Reopened for Further Verification','Faculty','Faculty (Hostel Department)','Official faculty update logged: Case Reopened for Further Verification','2026-11-27 11:29:56');
INSERT INTO "complaint_updates" VALUES(38,'PRD-2026-000101','Assigned','Forwarded by Warden to Campus Electrician for urgent repair','Hostel Warden','Hostel Warden (Hostel Administration Desk)','Please inspect the water heater electrical panel in Floor 3 immediately.','2026-11-27 11:37:54');
INSERT INTO "complaint_updates" VALUES(39,'PRD-2026-000101','Assigned','Forwarded by Warden to Electrician with Email Notification [Forwarded to: Sri. K. Venkateswarlu (Head Campus Electrician) <electrician.campus@rguktrkv.ac.in>]','Hostel Warden','Hostel Warden (Warden Administration Desk)','Warden forwarded: Immediate inspection required for the 3rd Floor electrical board and water booster pump.','2026-11-27 11:41:15');
INSERT INTO "complaint_updates" VALUES(40,'PRD-2026-000101','Assigned','Forwarded to Respective Person with Official Email Notification','Hostel Warden','Hostel Warden (Hostel Department)','Official faculty update logged: Forwarded to Respective Person with Official Email Notification','2026-11-27 11:42:32');
INSERT INTO "complaint_updates" VALUES(41,'PRD-2026-000101','Assigned','Forwarded to Sri. P. Subba Rao (Senior Campus Plumber) [Forwarded to: Sri. P. Subba Rao (Senior Campus Plumber) <plumber.campus@rguktrkv.ac.in>]','Hostel Warden','Hostel Warden (Hostel Department)','Forwarded by Hostel Warden to Senior Campus Plumber Sri. P. Subba Rao <plumber.campus@rguktrkv.ac.in> for immediate on-ground resolution.','2026-11-27 11:43:05');
INSERT INTO "complaint_updates" VALUES(42,'PRD-2026-000103','Assigned','Forwarded by Warden to Electrician [Forwarded to: Sri. B. Ramana (Hostel Maintenance Electrician) <electrician.hostel@rguktrkv.ac.in>]','Faculty','Faculty','Check ceiling fan regulator in room.','2026-11-27 11:51:19');
INSERT INTO "complaint_updates" VALUES(43,'PRD-2026-000103','Resolved','Issue Resolved & Verified by Assigned Personnel: Sri. B. Ramana (Hostel Maintenance Electrician) [Forwarded to: Sri. B. Ramana (Hostel Maintenance Electrician) <electrician.hostel@rguktrkv.ac.in>]','Hostel Maintenance Electrician','Hostel Maintenance Electrician (Sri. B. Ramana)','WORK COMPLETED: Ceiling fan capacitor and speed regulator unit replaced. Fan working smoothly now.','2026-11-27 11:51:20');
INSERT INTO "complaint_updates" VALUES(44,'PRD-2026-000101','Resolved','Issue Resolved & Verified by Assigned Personnel: Sri. P. Subba Rao (Senior Campus Plumber)','Sri. P. Subba Rao (Senior Campus Plumber)','Sri. P. Subba Rao (Senior Campus Plumber) (Hostel Department)','WORK COMPLETED: thnak you','2026-11-27 11:52:18');
INSERT INTO "complaint_updates" VALUES(45,'PRD-2026-000101','Resolved','Issue Resolved & Verified by Assigned Personnel: Sri. P. Subba Rao (Senior Campus Plumber) [Forwarded to: Sri. P. Subba Rao (Senior Campus Plumber) <chandurbharath1@gmail.com>]','Sri. P. Subba Rao (Senior Campus Plumber)','Sri. P. Subba Rao (Senior Campus Plumber) (Hostel Department)','WORK COMPLETED: thank you','2026-11-27 11:53:39');
INSERT INTO "complaint_updates" VALUES(46,'PRD-2026-000101','Assigned','Warden Forwarded Grievance to Electrician (Sri. K. Venkateswarlu) via Official Email <electrician.campus@rguktrkv.ac.in> [Forwarded via Official Email to: Sri. K. Venkateswarlu (Head Campus Electrician) <electrician.campus@rguktrkv.ac.in>]','Warden','Warden (Hostel Department)','Warden inspection completed. Faulty line forwarded to electrician for physical replacement.','2026-11-27 13:50:41');
INSERT INTO "complaint_updates" VALUES(47,'PRD-2026-000101','Resolved','Issue Resolved & Rectified by Assigned Personnel: Sri. K. Venkateswarlu (Head Campus Electrician)','Sri. K. Venkateswarlu (Head Campus Electrician)','Sri. K. Venkateswarlu (Head Campus Electrician) (Sri. K. Venkateswarlu)','WORK COMPLETED: Inspected room circuit and replaced worn-out socket. Normal power supply restored.','2026-11-27 13:50:41');
INSERT INTO "complaint_updates" VALUES(48,'PRD-2026-000116','Submitted','Complaint Submitted Anonymously','Student','Anonymous','Grievance registered securely. Identity remains 100% private.','2026-11-27 14:47:41');
INSERT INTO "complaint_updates" VALUES(49,'PRD-2026-000116','Pending at Department','Automated Routing to Infrastructure & Maintenance','System','Infrastructure & Maintenance','System automatically dispatched complaint to Infrastructure & Maintenance based on selected category [Infrastructure] and priority [Emergency].','2026-11-27 14:47:41');
CREATE TABLE complaints (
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
    , assigned_email TEXT);
INSERT INTO "complaints" VALUES(1,'PRD-2026-000101','Hostel','Serious','Water supply interruption in Omega Block - Floor 3','The drinking water dispenser and bathroom lines on floor 3 have had no pressure for the last 48 hours. Multiple rooms affected.','Hostel Department','Omega Hostel Block, 3rd Floor','2026-11-25','','','Resolved','Sri. K. Venkateswarlu (Head Campus Electrician)','WORK COMPLETED: Inspected room circuit and replaced worn-out socket. Normal power supply restored.','2026-11-25 10:15:00','2026-11-27 13:50:41','2026-11-27 13:50:41',NULL);
INSERT INTO "complaints" VALUES(2,'PRD-2026-000102','Mess','Moderate','Inconsistent hygiene and utensil cleanliness in Dining Hall 2','Plates and tumblers were observed to have residual oil spots during dinner service. Please ensure steam sterilization.','Mess Department','South Campus Dining Hall 2','2026-11-22','','','Resolved','Mr. V. Satyanarayana (Mess In-Charge)','Mess inspection completed. The issue has been addressed with the catering contractor, who installed high-temp wash sprayers and replaced worn wash scrubbers.','2026-11-22 19:40:00','2026-11-24 16:00:00','2026-11-24 16:00:00',NULL);
INSERT INTO "complaints" VALUES(3,'PRD-2026-000103','Academic','Normal','Request for extended library reference section hours before midterms','The reference section currently closes at 8:00 PM. We request keeping it open until 11:00 PM during midterm preparation weeks.','Academic Department','Central Digital Library','2026-11-26','','','Resolved','Sri. B. Ramana (Hostel Maintenance Electrician)','WORK COMPLETED: Ceiling fan capacitor and speed regulator unit replaced. Fan working smoothly now.','2026-11-26 11:20:00','2026-11-27 11:51:20','2026-11-27 11:51:20',NULL);
INSERT INTO "complaints" VALUES(4,'PRD-2026-000104','Faculty','Emergency','Lab projector and electrical short circuit hazard in Computer Lab 4','Sparking noticed from the overhead projector socket near Row 3. Strong electrical smell; students had to evacuate the corner.','Infrastructure & Maintenance','AB-2 Computer Lab 4','2026-11-27','','','Action in Progress','Er. M. Praveen (Executive Engineer)','','2026-11-27 09:30:00','2026-11-27 10:45:00',NULL,NULL);
INSERT INTO "complaints" VALUES(5,'PRD-2026-000109','Mess','Serious','Breakfast delay and drinking water filter maintenance in Mess 3','Water dispenser filter led indicates replace filter. Breakfast was delayed by 30 mins.','Mess Department','Central Dining Mess 3','2026-11-27','','','Action in Progress','Mr. V. Satyanarayana (Mess In-Charge)',NULL,'2026-11-27 10:24:22','2026-11-27 10:24:23',NULL,NULL);
INSERT INTO "complaints" VALUES(6,'PRD-2026-000110','Mess','Serious','insect found in uthappam','rdthgjgvfyfghj','Mess Department','mess 2','2026-11-27','','','Pending at Department','Unassigned',NULL,'2026-11-27 10:42:25','2026-11-27 10:42:25',NULL,NULL);
INSERT INTO "complaints" VALUES(7,'PRD-2026-000111','Hostel','Normal','yigho''','qkhugflgfderjhr','Academic Department','3re','2026-11-27','','','Pending at Department','Unassigned',NULL,'2026-11-27 11:07:18','2026-11-27 11:07:18',NULL,NULL);
INSERT INTO "complaints" VALUES(8,'PRD-2026-000112','Hostel','Moderate','faculty harrasment','jahfhfhajfh adsjhjah jghjkahjh ahgga','Academic Department','akjfdk','2026-11-27','','','Pending at Department','Unassigned',NULL,'2026-11-27 11:14:25','2026-11-27 11:14:25',NULL,NULL);
INSERT INTO "complaints" VALUES(9,'PRD-2026-000113','Academic','Emergency','huIWRUYUE','JAHKJF','Academic Department','EJHAKJD','2026-11-27','','','Pending at Department','Unassigned',NULL,'2026-11-27 11:18:16','2026-11-27 11:18:16',NULL,NULL);
INSERT INTO "complaints" VALUES(10,'PRD-2026-000114','Hostel','Normal','fan repair','dgfsdf repair','Academic Department','s-49','2026-11-27','','','Pending at Department','Unassigned',NULL,'2026-11-27 11:27:35','2026-11-27 11:27:35',NULL,NULL);
INSERT INTO "complaints" VALUES(11,'PRD-2026-000115','Hostel','Normal','repair fan','rfghf ffhgf','Hostel Department','s-49','2026-11-27','','','Reopened','Unassigned',NULL,'2026-11-27 11:28:47','2026-11-27 11:29:56',NULL,NULL);
INSERT INTO "complaints" VALUES(12,'PRD-2026-000116','Infrastructure','Emergency','jbulygyhoii','kkubfcyrfjckyrvtj','Infrastructure & Maintenance','5tg','2026-11-27','','','Pending at Department','Unassigned',NULL,'2026-11-27 14:47:41','2026-11-27 14:47:41',NULL,NULL);
CREATE TABLE departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      head_faculty TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
INSERT INTO "departments" VALUES(1,'Hostel Department','Oversees hostel maintenance, allotment, hygiene, and room facilities','Dr. Ramesh Kumar (Warden)','2026-11-27 10:14:52');
INSERT INTO "departments" VALUES(2,'Academic Department','Academic schedules, exams, grade inquiries, and classroom facilities','Prof. Sunita Reddy (Dean Academics)','2026-11-27 10:14:53');
INSERT INTO "departments" VALUES(3,'Mess Department','Campus dining halls, food quality inspection, and catering','Mr. V. Satyanarayana (Mess In-Charge)','2026-11-27 10:14:54');
INSERT INTO "departments" VALUES(4,'Faculty / Staff Affairs','Faculty coordination, lecture arrangements, student grievances regarding instruction','Prof. K. Venkatesh','2026-11-27 10:14:55');
INSERT INTO "departments" VALUES(5,'Infrastructure & Maintenance','Water, power, campus roads, internet, AC and electrical fixtures','Er. M. Praveen (Executive Engineer)','2026-11-27 10:14:56');
INSERT INTO "departments" VALUES(6,'Administrative Department','Fee clearance, scholarship certificates, library cards and general operations','Dr. S. R. Sharma (Director Office)','2026-11-27 10:14:56');
CREATE TABLE personnel (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      role_category TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      department TEXT NOT NULL,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
INSERT INTO "personnel" VALUES(1,'Sri. K. Venkateswarlu','Head Campus Electrician','Electrician','electrician.campus@rguktrkv.ac.in','Infrastructure & Maintenance','+91 94401 23001','2026-11-27 13:42:30');
INSERT INTO "personnel" VALUES(2,'Sri. B. Ramana','Hostel Maintenance Electrician','Electrician','electrician.hostel@rguktrkv.ac.in','Hostel Department','+91 94401 23002','2026-11-27 13:42:30');
INSERT INTO "personnel" VALUES(3,'Sri. M. Chennaiah','Chief Campus Carpenter','Carpenter','carpenter.campus@rguktrkv.ac.in','Infrastructure & Maintenance','+91 94401 23003','2026-11-27 13:42:30');
INSERT INTO "personnel" VALUES(4,'Sri. T. Narayana','Hostel Furniture & Carpentry In-charge','Carpenter','carpenter.hostel@rguktrkv.ac.in','Hostel Department','+91 94401 23004','2026-11-27 13:42:30');
INSERT INTO "personnel" VALUES(5,'Sri. P. Subba Rao','Senior Campus Plumber','Plumber','plumber.campus@rguktrkv.ac.in','Infrastructure & Maintenance','+91 94401 23005','2026-11-27 13:42:31');
INSERT INTO "personnel" VALUES(6,'Prof. Y. Chandrasekhar','Dean of Student Welfare (DSW)','Dean of Student Welfare','dsw@rguktrkv.ac.in','Administrative Department','+91 8568 283601','2026-11-27 13:42:31');
INSERT INTO "personnel" VALUES(7,'Prof. Sunita Reddy','Dean of Academic Affairs (DAA)','Dean of Academics','dean.academics@rguktrkv.ac.in','Academic Department','+91 8568 283602','2026-11-27 13:42:31');
INSERT INTO "personnel" VALUES(8,'Dr. Ramesh Kumar','Chief Warden (Boys Hostels)','Warden','warden.boys@rguktrkv.ac.in','Hostel Department','+91 8568 283603','2026-11-27 13:42:31');
INSERT INTO "personnel" VALUES(9,'Dr. K. Anitha','Chief Warden (Girls Hostels)','Warden','warden.girls@rguktrkv.ac.in','Hostel Department','+91 8568 283604','2026-11-27 13:42:32');
INSERT INTO "personnel" VALUES(10,'Mr. V. Satyanarayana','Chief Mess In-Charge','Mess In-Charge','incharge.mess@rguktrkv.ac.in','Mess Department','+91 8568 283605','2026-11-27 13:42:32');
INSERT INTO "personnel" VALUES(11,'Er. M. Praveen','Executive Engineer (Civil/Electrical)','Executive Engineer','ee.engineering@rguktrkv.ac.in','Infrastructure & Maintenance','+91 8568 283606','2026-11-27 13:42:33');
INSERT INTO "personnel" VALUES(12,'Mr. G. Srinivasulu','Network & IT Support Lead','Network Engineer','network.support@rguktrkv.ac.in','Infrastructure & Maintenance','+91 8568 283607','2026-11-27 13:42:33');
CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL, -- 'student', 'faculty', 'director'
      department TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    , password TEXT DEFAULT "rgukt@123");
INSERT INTO "users" VALUES(1,'student.demo@rgukt.ac.in','student','Student Body','2026-11-27 10:15:00','rgukt@123');
INSERT INTO "users" VALUES(2,'warden.hostel@rgukt.ac.in','faculty','Hostel Department','2026-11-27 10:15:01','rgukt@123');
INSERT INTO "users" VALUES(3,'faculty.academic@rgukt.ac.in','faculty','Academic Department','2026-11-27 10:15:02','rgukt@123');
INSERT INTO "users" VALUES(4,'incharge.mess@rgukt.ac.in','faculty','Mess Department','2026-11-27 10:15:02','rgukt@123');
INSERT INTO "users" VALUES(5,'director@rgukt.ac.in','director','Directorate','2026-11-27 10:15:03','rgukt@123');
INSERT INTO "users" VALUES(16,'s200199@rgukt.ac.in','student','General','2026-11-27 10:24:22','rgukt@123');
INSERT INTO "users" VALUES(17,'r240029@rgukt.ac.in','student','General','2026-11-27 10:40:49','rgukt@123');
INSERT INTO "users" VALUES(23,'r200101@rguktrkv.ac.in','student','General','2026-11-27 11:02:34','rgukt@123');
INSERT INTO "users" VALUES(44,'student.demo@rguktrkv.ac.in','student','Student Body','2026-11-27 12:02:46','student@123');
INSERT INTO "users" VALUES(45,'warden.hostel@rguktrkv.ac.in','faculty','Hostel Department','2026-11-27 12:02:47','warden@123');
INSERT INTO "users" VALUES(46,'faculty.academic@rguktrkv.ac.in','faculty','Academic Department','2026-11-27 12:02:47','faculty@123');
INSERT INTO "users" VALUES(47,'incharge.mess@rguktrkv.ac.in','faculty','Mess Department','2026-11-27 12:02:48','mess@123');
INSERT INTO "users" VALUES(48,'director@rguktrkv.ac.in','director','Directorate','2026-11-27 12:02:48','director@123');
INSERT INTO "users" VALUES(70,'b181234@rguktrkv.ac.in','STUDENT','General','2026-11-27 15:05:31','Password123!');
INSERT INTO "users" VALUES(71,'admin@rguktrkv.ac.in','admin','System Administration','2026-11-27 15:23:42','admin@123');
INSERT INTO "users" VALUES(78,'bharath@rguktrkv.ac.in','student','Student Body','2026-11-27 17:19:04','123456789');
DELETE FROM "sqlite_sequence";
INSERT INTO "sqlite_sequence" VALUES('departments',84);
INSERT INTO "sqlite_sequence" VALUES('categories',84);
INSERT INTO "sqlite_sequence" VALUES('users',78);
INSERT INTO "sqlite_sequence" VALUES('complaints',12);
INSERT INTO "sqlite_sequence" VALUES('complaint_updates',49);
INSERT INTO "sqlite_sequence" VALUES('personnel',12);
COMMIT;
