import env from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import {
  Announcement,
  Assignment,
  Attendance,
  Exam,
  Homework,
  Note,
  Notification,
  Practical,
  Reminder,
  StudyGoal,
  StudySession,
  Subject,
  User,
} from '../models/index.js';
import { addDays } from '../utils/dateUtils.js';

async function seed() {
  await connectDB();
  console.log('[seed] Clearing existing demo records...');

  const existingEmails = [env.demoStudent.email, env.demoAdmin.email];
  const oldUsers = await User.find({ email: { $in: existingEmails } });
  const oldIds = oldUsers.map((u) => u._id);

  if (oldIds.length > 0) {
    await Promise.all([
      Assignment.deleteMany({ user: { $in: oldIds } }),
      Exam.deleteMany({ user: { $in: oldIds } }),
      Homework.deleteMany({ user: { $in: oldIds } }),
      Practical.deleteMany({ user: { $in: oldIds } }),
      Attendance.deleteMany({ user: { $in: oldIds } }),
      Reminder.deleteMany({ user: { $in: oldIds } }),
      Notification.deleteMany({ user: { $in: oldIds } }),
      Note.deleteMany({ user: { $in: oldIds } }),
      StudySession.deleteMany({ user: { $in: oldIds } }),
      StudyGoal.deleteMany({ user: { $in: oldIds } }),
      Subject.deleteMany({ user: { $in: oldIds } }),
      Announcement.deleteMany({ author: { $in: oldIds } }),
      User.deleteMany({ _id: { $in: oldIds } }),
    ]);
  }

  console.log('[seed] Creating demo student and faculty accounts...');
  const student = await User.create({
    name: 'Alex Morgan',
    email: env.demoStudent.email,
    password: env.demoStudent.password,
    role: 'student',
    college: 'National Institute of Engineering & Technology',
    branch: 'Computer Science & Engineering',
    semester: 5,
    enrollmentNo: 'CSE2024042',
    bio: 'Final-year focused CSE student building full-stack projects and preparing for placements.',
    avatarColor: '#4F46E5',
    attendanceThreshold: 75,
    theme: 'light',
    notificationPrefs: {
      inApp: true,
      email: false,
      browser: false,
      dailySummary: true,
      overdueAlerts: true,
      examAlerts: true,
      defaultLeadMinutes: 60,
    },
  });

  const admin = await User.create({
    name: 'Dr. Priya Nair',
    email: env.demoAdmin.email,
    password: env.demoAdmin.password,
    role: 'admin',
    college: 'National Institute of Engineering & Technology',
    branch: 'Computer Science & Engineering',
    semester: 1,
    enrollmentNo: 'FAC-CSE-108',
    avatarColor: '#7C3AED',
  });

  const subjectDefs = [
    {
      name: 'Data Structures & Algorithms',
      code: 'CS501',
      faculty: 'Dr. Arjun Mehta',
      credits: 4,
      color: '#4F46E5',
      description: 'Trees, graphs, dynamic programming, greedy methods, and complexity analysis.',
    },
    {
      name: 'Database Management Systems',
      code: 'CS502',
      faculty: 'Prof. Kavita Rao',
      credits: 4,
      color: '#7C3AED',
      description: 'Relational algebra, SQL, normalization, indexing, and transactions.',
    },
    {
      name: 'Operating Systems',
      code: 'CS503',
      faculty: 'Dr. Sameer Kulkarni',
      credits: 4,
      color: '#2563EB',
      description: 'Process scheduling, concurrency, deadlocks, memory management, and file systems.',
    },
    {
      name: 'Computer Networks',
      code: 'CS504',
      faculty: 'Prof. Neha Verma',
      credits: 3,
      color: '#0891B2',
      description: 'OSI/TCP-IP stack, routing protocols, congestion control, and network security.',
    },
    {
      name: 'Web Engineering & MERN',
      code: 'CS505',
      faculty: 'Prof. Rohan Desai',
      credits: 3,
      color: '#059669',
      description: 'Modern React, Node.js, Express REST APIs, MongoDB, and deployment pipelines.',
    },
  ];

  const subjects = await Subject.insertMany(
    subjectDefs.map((s) => ({ ...s, user: student._id, semester: 5 }))
  );
  const [dsa, dbms, os, cn, web] = subjects;
  const now = new Date();

  console.log('[seed] Seeding assignments, exams, homework, and practicals...');
  await Assignment.insertMany([
    {
      user: student._id,
      subject: dsa._id,
      title: 'Graph Algorithms Problem Set',
      description: 'Solve shortest-path (Dijkstra, Bellman-Ford) and MST problems with complexity proofs.',
      faculty: dsa.faculty,
      deadline: addDays(now, 2),
      priority: 'urgent',
      status: 'in_progress',
      maxMarks: 25,
    },
    {
      user: student._id,
      subject: dbms._id,
      title: 'ER Diagram & 3NF Normalization Report',
      description: 'Design a university course registration schema normalized up to BCNF with sample SQL.',
      faculty: dbms.faculty,
      deadline: addDays(now, 0),
      priority: 'high',
      status: 'pending',
      maxMarks: 20,
    },
    {
      user: student._id,
      subject: os._id,
      title: 'CPU Scheduling Simulator Analysis',
      description: 'Compare FCFS, SJF, Round Robin, and Priority scheduling across 5 workloads.',
      faculty: os.faculty,
      deadline: addDays(now, -1),
      priority: 'high',
      status: 'pending',
      maxMarks: 20,
    },
    {
      user: student._id,
      subject: web._id,
      title: 'REST API Authentication Module',
      description: 'Implement JWT auth with bcrypt password hashing and protected Express middleware.',
      faculty: web.faculty,
      deadline: addDays(now, -3),
      priority: 'medium',
      status: 'submitted',
      submittedAt: addDays(now, -3),
      submissionNote: 'Submitted GitHub repo link and Postman collection.',
      maxMarks: 30,
    },
    {
      user: student._id,
      subject: cn._id,
      title: 'Subnetting & CIDR Worksheet',
      description: 'Calculate subnet masks, host ranges, and broadcast addresses for 6 enterprise scenarios.',
      faculty: cn.faculty,
      deadline: addDays(now, 5),
      priority: 'medium',
      status: 'pending',
      maxMarks: 15,
    },
    {
      user: student._id,
      subject: dsa._id,
      title: 'Dynamic Programming Case Study',
      description: 'Memoization vs tabulation benchmarks for Knapsack and LCS.',
      faculty: dsa.faculty,
      deadline: addDays(now, -6),
      priority: 'low',
      status: 'submitted',
      submittedAt: addDays(now, -7),
      maxMarks: 15,
    },
  ]);

  await Exam.insertMany([
    {
      user: student._id,
      subject: dsa._id,
      title: 'DSA End-Semester Examination',
      type: 'semester',
      examDate: addDays(now, 16),
      startTime: '09:30',
      durationMinutes: 180,
      venue: 'Academic Block A – Hall 204',
      totalMarks: 100,
      prepStatus: 'in_progress',
      syllabusItems: [
        { topic: 'Asymptotic Analysis & Recurrences', unit: 'Unit 1', completed: true, completedAt: addDays(now, -5) },
        { topic: 'Binary Trees, AVL & Heaps', unit: 'Unit 2', completed: true, completedAt: addDays(now, -2) },
        { topic: 'Graph Traversals & Shortest Paths', unit: 'Unit 3', completed: false },
        { topic: 'Dynamic Programming & Backtracking', unit: 'Unit 4', completed: false },
      ],
      notes: 'Focus heavily on Dijkstra proof and DP state transitions.',
    },
    {
      user: student._id,
      subject: dbms._id,
      title: 'DBMS Internal Test II',
      type: 'internal',
      examDate: addDays(now, 6),
      startTime: '11:00',
      durationMinutes: 90,
      venue: 'Seminar Hall 2',
      totalMarks: 40,
      prepStatus: 'in_progress',
      syllabusItems: [
        { topic: 'Functional Dependencies & BCNF', unit: 'Unit 3', completed: true, completedAt: addDays(now, -1) },
        { topic: 'Indexing & B+ Trees', unit: 'Unit 4', completed: false },
        { topic: 'ACID Properties & Concurrency Control', unit: 'Unit 4', completed: false },
      ],
      notes: 'Practice serializability conflict graphs.',
    },
    {
      user: student._id,
      subject: cn._id,
      title: 'TCP/IP & Routing Pop Quiz',
      type: 'quiz',
      examDate: addDays(now, 3),
      startTime: '14:00',
      durationMinutes: 30,
      venue: 'Room CS-301',
      totalMarks: 15,
      prepStatus: 'ready',
      syllabusItems: [
        { topic: 'TCP 3-Way Handshake', unit: 'Unit 2', completed: true, completedAt: now },
        { topic: 'Distance Vector vs Link State', unit: 'Unit 3', completed: true, completedAt: now },
      ],
    },
    {
      user: student._id,
      subject: os._id,
      title: 'Operating Systems End-Semester Exam',
      type: 'semester',
      examDate: addDays(now, 21),
      startTime: '09:30',
      durationMinutes: 180,
      venue: 'Academic Block B – Hall 101',
      totalMarks: 100,
      prepStatus: 'not_started',
      syllabusItems: [
        { topic: 'Process Synchronization & Semaphores', unit: 'Unit 2', completed: false },
        { topic: 'Deadlocks & Banker Algorithm', unit: 'Unit 3', completed: false },
        { topic: 'Virtual Memory & Page Replacement', unit: 'Unit 4', completed: false },
      ],
    },
  ]);

  await Homework.insertMany([
    {
      user: student._id,
      subject: dsa._id,
      title: 'Solve 5 LeetCode Medium Tree Problems',
      description: 'Focus on LCA, Diameter, and Level-order traversal.',
      dueDate: addDays(now, 1),
      priority: 'high',
      status: 'pending',
    },
    {
      user: student._id,
      subject: dbms._id,
      title: 'Write 10 SQL Join & Subquery Exercises',
      description: 'Use the Northwind sample dataset in PostgreSQL or MongoDB aggregation.',
      dueDate: addDays(now, 0),
      priority: 'medium',
      status: 'in_progress',
    },
    {
      user: student._id,
      subject: cn._id,
      title: 'Summarize HTTP/2 vs HTTP/3 Differences',
      description: 'Prepare a 1-page note for tomorrow’s lecture discussion.',
      dueDate: addDays(now, -1),
      priority: 'low',
      status: 'completed',
      completedAt: addDays(now, -1),
    },
  ]);

  await Practical.insertMany([
    {
      user: student._id,
      subject: dbms._id,
      title: 'SQL Triggers & Stored Procedures Lab',
      experimentNo: 'LAB-07',
      labManualRef: 'DBMS Lab Manual pp. 42–49',
      description: 'Complete trigger automation and journal record writing before lab viva.',
      submissionDeadline: addDays(now, 4),
      fileSubmitted: false,
      status: 'in_progress',
      experiments: [
        { name: 'BEFORE INSERT audit trigger', performed: true, recordWritten: true, completedAt: addDays(now, -1) },
        { name: 'Stored procedure for grade calculation', performed: true, recordWritten: false },
        { name: 'Cursor iteration demo', performed: false, recordWritten: false },
      ],
    },
    {
      user: student._id,
      subject: os._id,
      title: 'POSIX Threads & Mutex Lab File',
      experimentNo: 'LAB-06',
      labManualRef: 'OS Lab Manual pp. 31–38',
      description: 'Implement producer-consumer problem using pthreads and semaphores.',
      submissionDeadline: addDays(now, 2),
      fileSubmitted: false,
      status: 'pending',
      experiments: [
        { name: 'Bounded buffer implementation', performed: true, recordWritten: false },
        { name: 'Deadlock avoidance demo', performed: false, recordWritten: false },
      ],
    },
    {
      user: student._id,
      subject: web._id,
      title: 'React Hooks & REST Integration Lab',
      experimentNo: 'LAB-05',
      labManualRef: 'MERN Lab Sheet #5',
      description: 'Build a CRUD task manager connected to Express backend.',
      submissionDeadline: addDays(now, -2),
      fileSubmitted: true,
      fileSubmittedAt: addDays(now, -2),
      status: 'completed',
      experiments: [
        { name: 'Axios interceptors setup', performed: true, recordWritten: true, completedAt: addDays(now, -3) },
        { name: 'Protected routes with React Router', performed: true, recordWritten: true, completedAt: addDays(now, -2) },
      ],
    },
  ]);

  console.log('[seed] Seeding attendance records...');
  await Attendance.insertMany([
    {
      user: student._id,
      subject: dsa._id,
      totalClasses: 32,
      attendedClasses: 28,
      requiredPercentage: 75,
      history: [
        { date: addDays(now, -3), status: 'present' },
        { date: addDays(now, -1), status: 'present' },
      ],
    },
    {
      user: student._id,
      subject: dbms._id,
      totalClasses: 28,
      attendedClasses: 20,
      requiredPercentage: 75,
      history: [
        { date: addDays(now, -2), status: 'absent', note: 'Medical appointment' },
        { date: addDays(now, -1), status: 'present' },
      ],
    },
    {
      user: student._id,
      subject: os._id,
      totalClasses: 30,
      attendedClasses: 19,
      requiredPercentage: 75,
      history: [{ date: addDays(now, -2), status: 'absent' }],
    },
    {
      user: student._id,
      subject: cn._id,
      totalClasses: 24,
      attendedClasses: 21,
      requiredPercentage: 75,
      history: [{ date: addDays(now, -1), status: 'present' }],
    },
    {
      user: student._id,
      subject: web._id,
      totalClasses: 22,
      attendedClasses: 20,
      requiredPercentage: 75,
      history: [{ date: now, status: 'present' }],
    },
  ]);

  console.log('[seed] Seeding notes, study sessions, goals, reminders, notifications, and announcements...');
  await Note.insertMany([
    {
      user: student._id,
      subject: dsa._id,
      title: 'Graph Algorithms Cheat Sheet',
      description: 'Concise comparison of BFS, DFS, Dijkstra, Bellman-Ford, Floyd-Warshall, and Kruskal.',
      topics: ['Dijkstra', 'MST', 'Topological Sort', 'BFS/DFS'],
      resourceType: 'note',
      isPinned: true,
    },
    {
      user: student._id,
      subject: dbms._id,
      title: 'Normalization & BCNF Worked Examples',
      description: 'Step-by-step decomposition examples from 1NF through BCNF with lossless join checks.',
      topics: ['1NF-3NF', 'BCNF', 'Functional Dependencies'],
      resourceType: 'link',
      externalUrl: 'https://www.postgresql.org/docs/current/tutorial.html',
    },
    {
      user: student._id,
      subject: web._id,
      title: 'Express Security & JWT Best Practices',
      description: 'Checklist covering Helmet, CORS, bcrypt cost factors, input validation, and ownership checks.',
      topics: ['JWT', 'Security', 'OWASP', 'Express'],
      resourceType: 'link',
      externalUrl: 'https://expressjs.com/en/advanced/best-practice-security.html',
      isPinned: true,
    },
  ]);

  await StudySession.insertMany([
    {
      user: student._id,
      subject: dsa._id,
      title: 'Dijkstra & Bellman-Ford Revision',
      date: addDays(now, -5),
      plannedMinutes: 90,
      durationMinutes: 90,
      priority: 'high',
      focusRating: 5,
      status: 'completed',
    },
    {
      user: student._id,
      subject: dbms._id,
      title: 'SQL Joins & Normalization Practice',
      date: addDays(now, -3),
      plannedMinutes: 60,
      durationMinutes: 75,
      priority: 'high',
      focusRating: 4,
      status: 'completed',
    },
    {
      user: student._id,
      subject: os._id,
      title: 'Scheduling Algorithms Notes',
      date: addDays(now, -2),
      plannedMinutes: 60,
      durationMinutes: 60,
      priority: 'medium',
      focusRating: 4,
      status: 'completed',
    },
    {
      user: student._id,
      subject: web._id,
      title: 'Full-Stack Deployment Walkthrough',
      date: addDays(now, -1),
      plannedMinutes: 120,
      durationMinutes: 105,
      priority: 'medium',
      focusRating: 5,
      status: 'completed',
    },
    {
      user: student._id,
      subject: cn._id,
      title: 'TCP Congestion Control Prep',
      date: now,
      plannedMinutes: 45,
      durationMinutes: 0,
      priority: 'high',
      status: 'planned',
    },
  ]);

  await StudyGoal.insertMany([
    {
      user: student._id,
      subject: dsa._id,
      title: 'Finish 2 hours of graph problem practice',
      scope: 'daily',
      priority: 'high',
      targetMinutes: 120,
      completedMinutes: 60,
      dueDate: now,
    },
    {
      user: student._id,
      subject: dbms._id,
      title: 'Revise BCNF & 4NF decomposition rules',
      scope: 'daily',
      priority: 'high',
      targetMinutes: 45,
      completedMinutes: 45,
      isRevisionItem: true,
      completed: true,
      dueDate: now,
    },
    {
      user: student._id,
      subject: os._id,
      title: 'Complete 8 hours of OS exam preparation',
      scope: 'weekly',
      priority: 'high',
      targetMinutes: 480,
      completedMinutes: 120,
      dueDate: addDays(now, 6),
    },
    {
      user: student._id,
      subject: cn._id,
      title: 'Revise OSI layer protocols table',
      scope: 'weekly',
      priority: 'medium',
      targetMinutes: 60,
      completedMinutes: 0,
      isRevisionItem: true,
      dueDate: addDays(now, 4),
    },
  ]);

  await Reminder.insertMany([
    {
      user: student._id,
      title: 'Submit ER Diagram & 3NF Report',
      description: 'Upload PDF before 11:59 PM on portal.',
      remindAt: addDays(now, 0),
      interval: 'once',
      channel: 'in_app',
      relatedType: 'assignment',
      status: 'active',
    },
    {
      user: student._id,
      title: 'Daily Evening Revision Block',
      description: 'Review flashcards and tomorrow’s deadlines.',
      remindAt: addDays(now, 1),
      interval: 'daily',
      channel: 'in_app',
      relatedType: 'custom',
      status: 'active',
    },
    {
      user: student._id,
      title: 'DBMS Internal Test II Prep Check',
      description: 'Verify B+ tree and ACID summary notes.',
      remindAt: addDays(now, 4),
      interval: 'once',
      channel: 'in_app',
      relatedType: 'exam',
      status: 'active',
    },
  ]);

  await Notification.insertMany([
    {
      user: student._id,
      title: 'Attendance Alert: Operating Systems',
      message: 'Your self-entered attendance is 63.3%, below the 75% target. Attend the next 14 classes to recover.',
      type: 'attendance',
      priority: 'high',
      link: '/attendance',
    },
    {
      user: student._id,
      title: 'Overdue Task: CPU Scheduling Simulator Analysis',
      message: 'This OS assignment passed its submission deadline yesterday.',
      type: 'overdue',
      priority: 'high',
      link: '/assignments',
    },
    {
      user: student._id,
      title: 'Welcome to CampusTrack!',
      message: 'Your demo academic workspace is loaded with sample courses, deadlines, and study metrics.',
      type: 'system',
      priority: 'low',
      link: '/dashboard',
    },
  ]);

  await Announcement.insertMany([
    {
      author: admin._id,
      authorName: 'Dr. Priya Nair (Demo Admin)',
      title: 'Semester V Internal Assessment II Timetable Released',
      content:
        'Demo notice: Internal Assessment II runs from the 12th to 16th of the month. Please verify room allocations and ensure all practical files are signed before sitting for the viva.',
      category: 'exam',
      department: 'Computer Science & Engineering',
      semester: 'Semester 5',
      pinned: true,
      isDemo: true,
      sourceLabel: 'demo',
    },
    {
      author: admin._id,
      authorName: 'Dr. Priya Nair (Demo Admin)',
      title: 'Annual Tech Symposium & Hackathon Registrations Open',
      content:
        'Demo notice: Teams of 2–4 students can register for the 24-hour Campus Innovation Hackathon. Tracks include AI for Education, Civic Tech, and Sustainable Systems.',
      category: 'event',
      department: 'All Departments',
      semester: 'All Semesters',
      pinned: false,
      isDemo: true,
      sourceLabel: 'demo',
    },
    {
      author: admin._id,
      authorName: 'Dr. Priya Nair (Demo Admin)',
      title: 'Lab Record Submission Window Reminder',
      content:
        'Demo notice: Please complete all pending experiment write-ups and upload digital lab reports prior to Friday 5:00 PM to avoid late penalties.',
      category: 'academic',
      department: 'Computer Science & Engineering',
      semester: 'Semester 5',
      pinned: false,
      isDemo: true,
      sourceLabel: 'demo',
    },
  ]);

  console.log('[seed] CampusTrack demo data seeded successfully!');
  console.log(`[seed] Demo Student: ${env.demoStudent.email} / ${env.demoStudent.password}`);
  console.log(`[seed] Demo Admin:   ${env.demoAdmin.email} / ${env.demoAdmin.password}`);
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('[seed] Failed:', err);
  await disconnectDB();
  process.exit(1);
});
