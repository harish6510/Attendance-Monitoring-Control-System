const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'attendance.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // One-time reset to apply multi-record support
  db.run("DROP TABLE IF EXISTS message_logs");
  db.run("DROP TABLE IF EXISTS attendance");
  db.run("DROP TABLE IF EXISTS users");

  // Users Table (Students & Faculty)
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('student', 'faculty')) NOT NULL,
    name TEXT NOT NULL,
    email_or_phone TEXT,
    parent_email TEXT,
    branch TEXT,
    roll_number TEXT,
    qualification TEXT,
    department TEXT,
    subject TEXT,
    section TEXT,
    year INTEGER
  )`);

  // Attendance Table (Allow multiple records for demo 'pumping')
  db.run(`CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    status TEXT CHECK(status IN ('present', 'absent')) NOT NULL,
    subject TEXT,
    date TEXT,
    FOREIGN KEY (student_id) REFERENCES users(id)
  )`);

  // Message Logs Table (History of alerts sent to parents)
  db.run(`CREATE TABLE IF NOT EXISTS message_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id)
  )`);

  // Initial Data: 1 Faculty and 14+ Students
  const stmt = db.prepare("INSERT OR IGNORE INTO users (username, password, role, name, email_or_phone, parent_email, branch, roll_number, qualification, department, subject, section, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

  // Faculty
  stmt.run("faculty1", "password123", "faculty", "Prof. Siddharth", "prof@siddharth.edu", null, null, null, "Ph.D in AI", "Computer Science", "Machine Learning", null, null);

  // 15 Students - Distributed between the three provided emails
  const parentEmail1 = "ploke2001@gmail.com";
  const parentEmail2 = "pharish9010@gmail.com";
  const parentEmail3 = "dharanimalluri2@gmail.com";

  const students = [
    ["student1", "pass1", "Aarav Kumar", "aarav@mail.com", parentEmail1, "Computer Science", "22F61A1220", "A", 3],
    ["student2", "pass2", "Ishani Sharma", "ishani@mail.com", parentEmail2, "Computer Science", "22F61A1221", "A", 3],
    ["student3", "pass3", "Vihaan Singh", "vihaan@mail.com", parentEmail3, "Information Tech", "22F61A1222", "B", 3],
    ["student4", "pass4", "Ananya Iyer", "ananya@mail.com", parentEmail1, "Information Tech", "22F61A1223", "B", 3],
    ["student5", "pass5", "Arjun Reddy", "arjun@mail.com", parentEmail2, "Electronics", "22F61A1224", "A", 2],
    ["student6", "pass6", "Diya Malhotra", "diya@mail.com", parentEmail3, "Electronics", "22F61A1225", "A", 2],
    ["student7", "pass7", "Kabir Gupta", "kabir@mail.com", parentEmail1, "Mechanical", "22F61A1226", "B", 2],
    ["student8", "pass8", "Myra Verma", "myra@mail.com", parentEmail2, "Mechanical", "22F61A1227", "B", 2],
    ["student9", "pass9", "Rohan Das", "rohan@mail.com", parentEmail3, "Civil", "22F61A1228", "A", 4],
    ["student10", "pass10", "Sanya Kapur", "sanya@mail.com", parentEmail1, "Civil", "22F61A1229", "A", 4],
    ["student11", "pass11", "Advait Joshi", "advait@mail.com", parentEmail2, "Computer Science", "22F61A1230", "B", 4],
    ["student12", "pass12", "Kiara Bose", "kiara@mail.com", parentEmail3, "Computer Science", "22F61A1231", "B", 4],
    ["student13", "pass13", "Pranav Nair", "pranav@mail.com", parentEmail1, "Information Tech", "22F61A1232", "A", 1],
    ["student14", "pass14", "Zoya Khan", "zoya@mail.com", parentEmail2, "Information Tech", "22F61A1233", "A", 1],
    ["student15", "pass15", "Aryan Patel", "aryan@mail.com", parentEmail3, "Electronics", "22F61A1234", "B", 1]
  ];

  students.forEach(s => stmt.run(s[0], s[1], "student", s[2], s[3], s[4], s[5], s[6], null, null, null, s[7], s[8]));
  stmt.finalize();

  console.log("Database initialized with 15 students and 1 faculty.");
});

module.exports = db;
