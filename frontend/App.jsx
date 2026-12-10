import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  User, LogOut, CheckCircle, XCircle, AlertTriangle,
  TrendingUp, GraduationCap, Briefcase, ChevronRight,
  Loader2, Bell, Sparkles, Database, ShieldCheck, ArrowLeft,
  Mail, Phone, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:5000/api';

// --- Futuristic Landing ---
const LandingPage = () => {
  const navigate = useNavigate();
  return (
    <div className="container" style={{ paddingTop: '5vh' }}>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', marginBottom: '5rem' }}>
        <div style={{ display: 'inline-block', padding: '10px 20px', background: 'rgba(255,255,255,0.05)', borderRadius: '50px', marginBottom: '1rem', border: '1px solid rgba(255,255,255,0.1)' }}>
          <Sparkles size={16} style={{ color: '#00d2ff', verticalAlign: 'middle', marginRight: '8px' }} />
          <span style={{ fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase' }}>Next-Gen Attendance System</span>
        </div>
        <h1 style={{ fontSize: '4rem', fontWeight: '800', marginBottom: '1rem', lineHeight: '1' }}>
          Smart <span style={{ color: '#00d2ff' }}>Attendance</span> <br />
          <span style={{ fontSize: '3rem', opacity: 0.8 }}>Predictor AI</span>
        </h1>
      </motion.div>

      <div className="portal-grid">
        <motion.div className="glass-card portal-option" whileHover={{ scale: 1.05 }} onClick={() => navigate('/auth-choice?role=student')}>
          <div className="portal-icon" style={{ color: '#00d2ff' }}><GraduationCap size={80} /></div>
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Student Portal</h2>
          <button className="glow-btn">Enter Portal</button>
        </motion.div>
        <motion.div className="glass-card portal-option" whileHover={{ scale: 1.05 }} onClick={() => navigate('/auth-choice?role=faculty')}>
          <div className="portal-icon" style={{ color: '#3a7bd5' }}><Briefcase size={80} /></div>
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Faculty Portal</h2>
          <button className="glow-btn" style={{ background: 'linear-gradient(135deg, #3a7bd5, #00d2ff)' }}>Enter Portal</button>
        </motion.div>
      </div>
    </div>
  );
};

// --- Auth Choice ---
const AuthChoice = () => {
  const navigate = useNavigate();
  const query = new URLSearchParams(useLocation().search);
  const role = query.get('role');

  return (
    <div className="container" style={{ maxWidth: '600px', paddingTop: '15vh' }}>
      <div className="glass-card" style={{ border: '1px solid var(--primary)' }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '8px' }}><ArrowLeft size={18} /> Main Terminals</button>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '1.8rem' }}>Establish {role?.toUpperCase()} Connection</h2>
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <button className="glow-btn" onClick={() => navigate(`/login?role=${role}`)}>Sign In</button>
          <button className="glow-btn" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--primary)' }} onClick={() => navigate(`/signup?role=${role}`)}>Create New Identity</button>
        </div>
      </div>
    </div>
  );
};

// --- Signup Component ---
const Signup = () => {
  const [formData, setFormData] = useState({ username: '', password: '', name: '', contact: '', parentContact: '', branch: '', roll_number: '', qualification: '', department: '', subject: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const query = new URLSearchParams(useLocation().search);
  const role = query.get('role');

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // FIX: Use parent_email and navigate to choice page
      await axios.post(`${API_BASE}/signup`, { ...formData, role, email_or_phone: formData.contact, parent_email: formData.parentContact });
      alert(`Access Granted! Please Sign In to your new ${role} account.`);
      navigate(`/auth-choice?role=${role}`);
    } catch (err) {
      setError(err.response?.data?.error || "Connection failed. Identity might already exist.");
    }
    finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ maxWidth: '500px', paddingTop: '5vh' }}>
      <div className="glass-card">
        <button onClick={() => navigate(`/auth-choice?role=${role}`)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', marginBottom: '1.5rem' }}><ArrowLeft size={18} /> Back</button>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Register {role}</h2>
        <form onSubmit={handleSignup} style={{ display: 'grid', gap: '0.5rem' }}>
          <input className="modern-input" placeholder="Legal Name" onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          <input className="modern-input" placeholder="User Identifier" onChange={e => setFormData({ ...formData, username: e.target.value })} required />
          <input className="modern-input" type="password" placeholder="Secure Passhole" onChange={e => setFormData({ ...formData, password: e.target.value })} required />
          <input className="modern-input" placeholder="Direct Email" onChange={e => setFormData({ ...formData, contact: e.target.value })} required />

          {role === 'student' && (
            <>
              <select className="modern-input" onChange={e => setFormData({ ...formData, branch: e.target.value })} required>
                <option value="">Select Department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Tech">Information Tech</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
              </select>
              <input className="modern-input" placeholder="Student ID (Roll Number)" onChange={e => setFormData({ ...formData, roll_number: e.target.value })} required />
              <input className="modern-input" placeholder="Parent Proxy Email" onChange={e => setFormData({ ...formData, parentContact: e.target.value })} required />
              <div style={{ display: 'flex', gap: '10px' }}>
                <select className="modern-input" onChange={e => setFormData({ ...formData, year: parseInt(e.target.value) })} style={{ flex: 1 }} required>
                  <option value="">Year</option>
                  <option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option>
                </select>
                <select className="modern-input" onChange={e => setFormData({ ...formData, section: e.target.value })} style={{ flex: 1 }} required>
                  <option value="">Sector</option>
                  <option value="A">A</option><option value="B">B</option><option value="C">C</option>
                </select>
              </div>
            </>
          )}

          {role === 'faculty' && (
            <>
              <input className="modern-input" placeholder="Mastery Level (M.Tech/Ph.D)" onChange={e => setFormData({ ...formData, qualification: e.target.value })} required />
              <input className="modern-input" placeholder="Faculty Node (CSE/ECE)" onChange={e => setFormData({ ...formData, department: e.target.value })} required />
              <input className="modern-input" placeholder="Primary Subject" onChange={e => setFormData({ ...formData, subject: e.target.value })} required />
            </>
          )}

          {error && <p style={{ color: '#f43f5e', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}
          <button className="glow-btn" disabled={loading}>{loading ? 'Transmitting...' : 'Establish Profile'}</button>
        </form>
      </div>
    </div>
  );
};

// --- Login Component ---
const Login = ({ setAuth }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const query = new URLSearchParams(useLocation().search);
  const role = query.get('role');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API_BASE}/login`, { username, password, role });
      setAuth(res.data);
      navigate(`/${role}-portal`);
    } catch (err) {
      setError(err.response?.data?.error || "Access Denied. Check credentials.");
    }
    finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ maxWidth: '450px', paddingTop: '10vh' }}>
      <div className="glass-card">
        <button onClick={() => navigate(`/auth-choice?role=${role}`)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', marginBottom: '1.5rem' }}><ArrowLeft size={18} /> Back</button>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>{role?.toUpperCase()} SIGN-IN</h2>
        <form onSubmit={handleLogin} style={{ display: 'grid', gap: '1rem' }}>
          <input className="modern-input" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
          <input className="modern-input" type="password" placeholder="Passcode" value={password} onChange={e => setPassword(e.target.value)} required />
          {error && <p style={{ color: '#f43f5e', textAlign: 'center' }}>{error}</p>}
          <button className="glow-btn" disabled={loading}>{loading ? 'Syncing...' : 'ENTER SYSTEM'}</button>
        </form>
      </div>
    </div>
  );
};

// --- Faculty UI ---
const FacultyDashboard = ({ auth, logout }) => {
  const [students, setStudents] = useState([]);
  const [marking, setMarking] = useState(null);
  const [filterYear, setFilterYear] = useState('all');
  const [filterSection, setFilterSection] = useState('all');
  const [filterBranch, setFilterBranch] = useState('all');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [historyStudent, setHistoryStudent] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [view, setView] = useState('students');
  const [messageLogs, setMessageLogs] = useState([]);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API_BASE}/faculty/students`, { headers: { Authorization: `Bearer ${auth.token}` } });
      setStudents(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchMessageLogs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/faculty/message-logs`, { headers: { Authorization: `Bearer ${auth.token}` } });
      setMessageLogs(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchData();
    fetchMessageLogs();
  }, []);

  const mark = async (id, status) => {
    setMarking(id);
    try {
      await axios.post(`${API_BASE}/attendance/mark`,
        { studentId: id, status, subject: auth.subject, date: attendanceDate },
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );
      await fetchData();
      await fetchMessageLogs();
    } catch (err) { alert("System sync error."); }
    finally { setMarking(null); }
  };

  const fetchHistory = async (student) => {
    const res = await axios.get(`${API_BASE}/attendance/history/${student.id}`, { headers: { Authorization: `Bearer ${auth.token}` } });
    setHistoryData(res.data);
    setHistoryStudent(student);
  };

  const filteredStudents = students.filter(s => {
    return (filterYear === 'all' || s.year === parseInt(filterYear)) &&
      (filterSection === 'all' || s.section === filterSection) &&
      (filterBranch === 'all' || s.branch === filterBranch);
  });

  return (
    <div className="container animate-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h2>System Command</h2>
          <p style={{ color: 'var(--text-dim)' }}>Faculty: {auth.name}</p>
          <div style={{ fontSize: '13px', color: 'var(--primary)', marginTop: '5px' }}>
            <span>{auth.qualification}</span> • <span>{auth.department}</span> • <span>{auth.subject} Expert</span>
          </div>
        </div>
        <button className="glow-btn" style={{ background: '#333' }} onClick={logout}>Terminals Off</button>
      </header>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={() => setView('students')} className={view === 'students' ? 'glow-btn' : 'glow-btn'} style={{ flex: 1, background: view === 'students' ? '' : 'rgba(255,255,255,0.05)', boxShadow: view === 'students' ? '' : 'none' }}>Control Center</button>
        <button onClick={() => setView('messages')} className={view === 'messages' ? 'glow-btn' : 'glow-btn'} style={{ flex: 1, background: view === 'messages' ? '' : 'rgba(255,255,255,0.05)', boxShadow: view === 'messages' ? '' : 'none' }}>Signal History</button>
      </div>

      {view === 'students' ? (
        <>
          <div className="glass-card" style={{ marginBottom: '2rem', border: '1px solid var(--primary)', background: 'rgba(15,23,42,0.9)' }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '1.2rem', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px' }}>Global Sector Filters</h4>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '120px' }}>
                <label style={{ fontSize: '11px', opacity: 0.7, display: 'block', marginBottom: '5px' }}>Academic Year</label>
                <select className="modern-input" value={filterYear} onChange={e => setFilterYear(e.target.value)} style={{ padding: '10px' }}>
                  <option value="all">All Years</option>
                  <option value="1">1st Year</option><option value="2">2nd Year</option><option value="3">3rd Year</option><option value="4">4th Year</option>
                </select>
              </div>
              <div style={{ flex: 1, minWidth: '120px' }}>
                <label style={{ fontSize: '11px', opacity: 0.7, display: 'block', marginBottom: '5px' }}>Section</label>
                <select className="modern-input" value={filterSection} onChange={e => setFilterSection(e.target.value)} style={{ padding: '10px' }}>
                  <option value="all">All Sections</option>
                  <option value="A">A</option><option value="B">B</option><option value="C">C</option>
                </select>
              </div>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ fontSize: '11px', opacity: 0.7, display: 'block', marginBottom: '5px' }}>Department/Branch</label>
                <select className="modern-input" value={filterBranch} onChange={e => setFilterBranch(e.target.value)} style={{ padding: '10px' }}>
                  <option value="all">All Branches</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Tech">Information Tech</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Civil">Civil</option>
                </select>
              </div>
              <div style={{ flex: 1, minWidth: '150px' }}>
                <label style={{ fontSize: '11px', opacity: 0.7, display: 'block', marginBottom: '5px' }}>Operation Date</label>
                <input type="date" className="modern-input" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} style={{ padding: '8px' }} />
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '0' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Personnel Registry</h3>
              <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{filteredStudents.length} Matching</span>
            </div>
            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  {filteredStudents.map(s => (
                    <tr key={s.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1.2rem' }}>
                        <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{s.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '3px' }}>
                          {s.roll_number} • {s.branch} • Year {s.year}-{s.section}
                        </div>
                      </td>
                      <td style={{ padding: '1.2rem' }}>
                        <div style={{ color: s.isRisk ? '#f43f5e' : 'var(--primary)', fontWeight: 'bold', fontSize: '1.1rem' }}>{s.percentage}%</div>
                      </td>
                      <td style={{ padding: '1.2rem', textAlign: 'right' }}>
                        {marking === s.id ? <Loader2 className="animate-spin" /> : (
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button onClick={() => fetchHistory(s)} style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid var(--glass-border)', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px' }}>LOGS</button>
                            <button onClick={() => mark(s.id, 'present')} style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid #10b981', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px' }}>PRESENT</button>
                            <button onClick={() => mark(s.id, 'absent')} style={{ background: 'rgba(244,63,94,0.1)', color: '#f43f5e', border: '1px solid #f43f5e', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px' }}>ABSENT</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="glass-card" style={{ padding: '0' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <h3>Parent Alert Dispatch Log</h3>
          </div>
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', background: 'rgba(255,255,255,0.02)' }}>
                  <th style={{ padding: '1rem', fontSize: '12px' }}>TARGET</th>
                  <th style={{ padding: '1rem', fontSize: '12px' }}>GATEWAY</th>
                  <th style={{ padding: '1rem', fontSize: '12px' }}>PAYLOAD</th>
                  <th style={{ padding: '1rem', fontSize: '12px' }}>TIMESTAMP</th>
                </tr>
              </thead>
              <tbody>
                {messageLogs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{log.student_name}</td>
                    <td style={{ padding: '1rem', color: 'var(--primary)', fontSize: '12px' }}>{log.email}</td>
                    <td style={{ padding: '1rem', fontSize: '11px', opacity: 0.8 }}>{log.message}</td>
                    <td style={{ padding: '1rem', fontSize: '10px', whiteSpace: 'nowrap' }}>{new Date(log.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* History Modal */}
      <AnimatePresence>
        {historyStudent && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="glass-card" style={{ maxWidth: '600px', width: '100%', maxHeight: '80vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '1px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3>History Graph: {historyStudent.name}</h3>
                <button onClick={() => setHistoryStudent(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><XCircle /></button>
              </div>
              <div style={{ overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                      <th style={{ padding: '10px', fontSize: '12px' }}>DATE</th>
                      <th style={{ padding: '10px', fontSize: '12px' }}>SUBJECT</th>
                      <th style={{ padding: '10px', fontSize: '12px' }}>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyData.map((h, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '10px' }}>{h.date}</td>
                        <td style={{ padding: '10px' }}>{h.subject}</td>
                        <td style={{ padding: '10px', color: h.status === 'present' ? 'var(--primary)' : '#f43f5e', fontWeight: 'bold' }}>{h.status.toUpperCase()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Student UI ---
const StudentDashboard = ({ auth, logout }) => {
  const [data, setData] = useState(null);
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${API_BASE}/student/dashboard/${auth.id}`, { headers: { Authorization: `Bearer ${auth.token}` } });
        setData(res.data);
      } catch (err) { console.error(err); }
    };
    fetch();
  }, []);

  if (!data) return <div className="container" style={{ textAlign: 'center', paddingTop: '10vh' }}><Loader2 size={50} className="animate-spin" /></div>;

  return (
    <div className="container animate-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem' }}>
        <div>
          <h2>Core Analytics</h2>
          <p style={{ color: 'var(--text-dim)' }}>Student: {auth.name} ({auth.roll_number})</p>
          <p style={{ fontSize: '12px', color: 'var(--primary)', marginTop: '4px' }}>Sector {auth.year}-{auth.section} • {auth.branch}</p>
        </div>
        <button className="glow-btn" style={{ background: '#333' }} onClick={logout}>Exit Port</button>
      </header>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <div className="glass-card" style={{ gridColumn: 'span 2' }}>
          <h3 style={{ marginBottom: '1rem' }}>Verified Attendance</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '3rem', fontWeight: '800', color: data.percentage < 75 ? '#f43f5e' : 'var(--primary)' }}>{data.percentage}%</span>
            <div style={{ textAlign: 'right' }}>
              <div style={{ opacity: 0.7 }}>Sessions Recorded</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{data.attended_classes} / {data.total_classes}</div>
            </div>
          </div>
          <div className="attendance-progress" style={{ height: '30px', background: 'rgba(255,255,255,0.05)', borderRadius: '15px', overflow: 'hidden', marginTop: '1.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ width: `${data.percentage}%`, height: '100%', background: 'linear-gradient(90deg, #3a7bd5, #00d2ff)', boxShadow: '0 0 15px var(--primary-glow)' }}></div>
          </div>
          {data.percentage < 75 && (
            <div style={{ marginTop: '1.5rem', color: '#f43f5e', background: 'rgba(244,63,94,0.1)', padding: '1rem', borderRadius: '12px', border: '1px solid #f43f5e', display: 'flex', gap: '10px', alignItems: 'center' }}>
              <AlertTriangle /> Warning: Attendance below baseline (75%). Parent alerts active.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- App Assembly ---
function App() {
  const [auth, setAuth] = useState(JSON.parse(localStorage.getItem('auth')));

  const login = (data) => {
    localStorage.setItem('auth', JSON.stringify(data));
    setAuth(data);
  };

  const logout = () => {
    localStorage.removeItem('auth');
    setAuth(null);
  };

  return (
    <Router>
      <div className="college-header">
        <h1 className="college-name">Siddharth Institute of Engineering & Technology</h1>
      </div>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth-choice" element={<AuthChoice />} />
        <Route path="/login" element={<Login setAuth={login} />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/student-portal" element={auth?.role === 'student' ? <StudentDashboard auth={auth} logout={logout} /> : <Navigate to="/" />} />
        <Route path="/faculty-portal" element={auth?.role === 'faculty' ? <FacultyDashboard auth={auth} logout={logout} /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
