const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const db = require('./database');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 5000;
const SECRET_KEY = 'your_super_secret_key';

// Email Configuration (Update with your credentials)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'ploke2001@gmail.com',
        pass: 'zfmw mwfv ijeg igkc'
    }
});

app.use(cors());
app.use(bodyParser.json());

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Signup API
app.post('/api/signup', (req, res) => {
    const { username, password, role, name, email_or_phone, parent_email, branch, roll_number, qualification, department, subject, section, year } = req.body;
    const query = `INSERT INTO users (username, password, role, name, email_or_phone, parent_email, branch, roll_number, qualification, department, subject, section, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(query, [username, password, role, name, email_or_phone, parent_email, branch, roll_number, qualification, department, subject, section, year], function (err) {
        if (err) return res.status(400).json({ error: "Username already exists or invalid data" });
        res.json({ message: "Account created successfully", id: this.lastID });
    });
});

// Login API
app.post('/api/login', (req, res) => {
    const { username, password, role } = req.body;
    db.get("SELECT * FROM users WHERE username = ? AND role = ?", [username, role], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ error: `There is no ${role} account present with this username. Please sign up first.` });
        if (password === user.password) {
            const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY);
            res.json({
                token,
                role: user.role,
                name: user.name,
                id: user.id,
                branch: user.branch,
                roll_number: user.roll_number,
                qualification: user.qualification,
                department: user.department,
                subject: user.subject,
                parent_email: user.parent_email
            });
        } else {
            res.status(400).json({ error: "Invalid passcode for this account." });
        }
    });
});

// Fixed Student Dashboard logic: Total classes = instances of attendance for THAT student
app.get('/api/student/dashboard/:id', authenticateToken, (req, res) => {
    const studentId = req.params.id;
    const query = `
    SELECT 
      (SELECT COUNT(*) FROM attendance WHERE student_id = ?) as total_classes,
      (SELECT COUNT(*) FROM attendance WHERE student_id = ? AND status = 'present') as attended_classes
  `;
    db.get(query, [studentId, studentId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        const total = row.total_classes || 0;
        const attended = row.attended_classes || 0;
        const percentage = total === 0 ? 0 : (attended / total) * 100;
        let requiredMore = 0;
        if (percentage < 75) {
            // (attended + x) / (total + x) = 0.75
            requiredMore = Math.ceil((0.75 * total - attended) / 0.25);
            if (requiredMore < 0) requiredMore = 0;
        }
        res.json({ total, attended, percentage: percentage.toFixed(2), requiredMore, status: percentage < 75 ? "Shortage Risk" : "Eligible" });
    });
});

app.get('/api/faculty/students', authenticateToken, (req, res) => {
    if (req.user.role !== 'faculty') return res.sendStatus(403);
    const query = `
    SELECT u.id, u.name, u.parent_email, u.roll_number, u.branch, u.section, u.year,
    (SELECT COUNT(*) FROM attendance WHERE student_id = u.id) as total_classes,
    (SELECT COUNT(*) FROM attendance WHERE student_id = u.id AND status = 'present') as attended_classes
    FROM users u WHERE u.role = 'student'
  `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const students = rows.map(s => {
            const percentage = s.total_classes === 0 ? 0 : (s.attended_classes / s.total_classes) * 100;
            return { ...s, percentage: percentage.toFixed(2), isRisk: percentage < 75 };
        });
        res.json(students);
    });
});

app.get('/api/attendance/history/:studentId', authenticateToken, (req, res) => {
    const { studentId } = req.params;
    db.all("SELECT * FROM attendance WHERE student_id = ? ORDER BY date DESC", [studentId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/faculty/message-logs', authenticateToken, (req, res) => {
    if (req.user.role !== 'faculty') return res.sendStatus(403);
    const query = `
    SELECT ml.*, u.name as student_name 
    FROM message_logs ml 
    JOIN users u ON ml.student_id = u.id 
    ORDER BY ml.timestamp DESC
  `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/attendance/mark', authenticateToken, (req, res) => {
    if (req.user.role !== 'faculty') return res.sendStatus(403);
    const { studentId, status, subject, date: reqDate } = req.body;
    const date = reqDate || new Date().toISOString().split('T')[0];
    // Standard INSERT to allow stacking multiple records for demo purposes
    const query = `INSERT INTO attendance (student_id, status, subject, date) VALUES (?, ?, ?, ?)`;
    db.run(query, [studentId, status, subject, date], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        checkAndSendAlert(studentId);
        res.json({ message: "Attendance synced" });
    });
});

function checkAndSendAlert(studentId) {
    const query = `
    SELECT u.name, u.parent_email, u.roll_number,
    (SELECT COUNT(*) FROM attendance WHERE student_id = u.id) as total_classes,
    (SELECT COUNT(*) FROM attendance WHERE student_id = u.id AND status = 'present') as attended_classes
    FROM users u WHERE u.id = ?
  `;
    db.get(query, [studentId], (err, row) => {
        if (row && row.total_classes > 0) {
            const percentage = (row.attended_classes / row.total_classes) * 100;
            if (percentage < 75 && row.parent_email) {
                const message = `Dear Parent, this is to inform you that your child ${row.name} (Roll No: ${row.roll_number}) was absent and attendance was low in case it was continue it cant write the main exam. - Siddharth Institute`;

                // Real Email Sending logic
                const mailOptions = {
                    from: 'ploke2001@gmail.com',
                    to: row.parent_email,
                    subject: 'Low Attendance Alert - Siddharth Institute',
                    text: message
                };

                transporter.sendMail(mailOptions, (error, info) => {
                    if (error) {
                        console.log(`[EMAIL ERROR] Failed to send to ${row.parent_email}:`, error.message);
                    } else {
                        console.log(`[REAL EMAIL SENT] From: ploke2001@gmail.com | To: ${row.parent_email}`);
                    }
                });

                console.log(`[LOG] Dispatching real email to: ${row.parent_email}`);

                // Log to database
                db.run("INSERT INTO message_logs (student_id, email, message) VALUES (?, ?, ?)",
                    [studentId, row.parent_email, message]
                );
            }
        }
    });
}

app.listen(PORT, () => console.log(`Smart Server on http://localhost:${PORT}`));
