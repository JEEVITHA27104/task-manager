import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';

// ─── STYLES ──────────────────────────────────────────────────────────────────
const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0f172a; --card: #1e293b; --hover: #253452; --border: #334155;
    --text: #f8fafc; --muted: #94a3b8; --dim: #64748b;
    --accent: #6366f1; --accent2: #4f46e5; --accentSoft: rgba(99,102,241,.15);
    --green: #10b981; --greenSoft: rgba(16,185,129,.15);
    --yellow: #f59e0b; --yellowSoft: rgba(245,158,11,.15);
    --red: #ef4444; --redSoft: rgba(239,68,68,.15);
    --blue: #3b82f6; --blueSoft: rgba(59,130,246,.15);
    --r: 10px; --rLg: 16px; --shadow: 0 4px 24px rgba(0,0,0,.4);
  }
  body { font-family:'Inter',sans-serif; background:var(--bg); color:var(--text); min-height:100vh; -webkit-font-smoothing:antialiased; }
  a { color:inherit; text-decoration:none; }
  button { cursor:pointer; font-family:inherit; }
  input,textarea,select { font-family:inherit; }

  /* Layout */
  .layout { display:flex; min-height:100vh; }
  .sidebar { width:230px; background:var(--card); border-right:1px solid var(--border); display:flex; flex-direction:column; position:fixed; top:0; left:0; bottom:0; z-index:100; }
  .sidebar-logo { padding:22px 18px 18px; border-bottom:1px solid var(--border); font-size:1.15rem; font-weight:700; color:var(--accent); display:flex; align-items:center; gap:8px; }
  .sidebar-nav { flex:1; padding:14px 10px; display:flex; flex-direction:column; gap:3px; }
  .nav-btn { display:flex; align-items:center; gap:11px; padding:10px 12px; border-radius:var(--r); color:var(--muted); font-size:.88rem; font-weight:500; background:none; border:none; width:100%; text-align:left; transition:.15s; }
  .nav-btn:hover,.nav-btn.active { background:var(--accentSoft); color:var(--text); }
  .nav-btn.active { color:var(--accent); }
  .sidebar-foot { padding:14px 10px; border-top:1px solid var(--border); }
  .user-row { display:flex; align-items:center; gap:9px; padding:9px 11px; background:var(--hover); border-radius:var(--r); margin-bottom:7px; }
  .avatar { width:30px; height:30px; border-radius:50%; background:var(--accent); display:flex; align-items:center; justify-content:center; font-size:.8rem; font-weight:700; flex-shrink:0; }
  .u-name { font-size:.82rem; font-weight:600; }
  .u-role { font-size:.7rem; color:var(--dim); }
  .logout-btn { width:100%; padding:8px 12px; border-radius:var(--r); background:none; border:1px solid var(--border); color:var(--muted); font-size:.82rem; display:flex; align-items:center; gap:7px; transition:.15s; }
  .logout-btn:hover { background:var(--redSoft); color:var(--red); border-color:var(--red); }
  .main { margin-left:230px; flex:1; display:flex; flex-direction:column; }
  .topbar { padding:16px 28px; border-bottom:1px solid var(--border); background:var(--card); display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; z-index:50; }
  .topbar h2 { font-size:1rem; font-weight:600; }
  .page { padding:28px; flex:1; }

  /* Auth */
  .auth-wrap { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:20px; }
  .auth-box { background:var(--card); border:1px solid var(--border); border-radius:var(--rLg); padding:36px; width:100%; max-width:400px; box-shadow:var(--shadow); }
  .auth-logo { font-size:1.8rem; margin-bottom:14px; }
  .auth-box h2 { font-size:1.5rem; font-weight:700; margin-bottom:4px; }
  .auth-box p { color:var(--muted); font-size:.875rem; margin-bottom:24px; }
  .auth-foot { margin-top:18px; text-align:center; font-size:.85rem; color:var(--muted); }
  .auth-foot a { color:var(--accent); font-weight:500; cursor:pointer; }

  /* Form */
  .fg { margin-bottom:16px; }
  .fg label { display:block; font-size:.82rem; font-weight:500; color:var(--muted); margin-bottom:5px; }
  .fc { width:100%; padding:9px 13px; background:var(--bg); border:1px solid var(--border); border-radius:var(--r); color:var(--text); font-size:.875rem; outline:none; transition:.15s; }
  .fc:focus { border-color:var(--accent); box-shadow:0 0 0 3px var(--accentSoft); }
  .fc::placeholder { color:var(--dim); }
  select.fc option { background:var(--card); }
  textarea.fc { resize:vertical; min-height:75px; }

  /* Buttons */
  .btn { padding:9px 16px; border-radius:var(--r); font-size:.855rem; font-weight:600; border:1px solid transparent; display:inline-flex; align-items:center; gap:6px; transition:.15s; white-space:nowrap; }
  .btn-primary { background:var(--accent); color:#fff; border-color:var(--accent); }
  .btn-primary:hover { background:var(--accent2); }
  .btn-primary:disabled { opacity:.6; cursor:not-allowed; }
  .btn-secondary { background:var(--hover); color:var(--text); border-color:var(--border); }
  .btn-ghost { background:none; color:var(--muted); border-color:transparent; }
  .btn-ghost:hover { background:var(--hover); color:var(--text); }
  .btn-sm { padding:5px 11px; font-size:.78rem; }
  .btn-full { width:100%; justify-content:center; }
  .btn-lg { padding:11px 22px; font-size:.92rem; }

  /* Stats */
  .stats { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:24px; }
  .stat-card { background:var(--card); border:1px solid var(--border); border-radius:var(--rLg); padding:18px; display:flex; align-items:center; gap:13px; }
  .stat-icon { width:44px; height:44px; border-radius:var(--r); display:flex; align-items:center; justify-content:center; font-size:1.25rem; flex-shrink:0; }
  .si-blue { background:var(--blueSoft); } .si-yellow { background:var(--yellowSoft); }
  .si-purple { background:var(--accentSoft); } .si-green { background:var(--greenSoft); }
  .stat-label { font-size:.74rem; color:var(--muted); font-weight:500; text-transform:uppercase; letter-spacing:.4px; }
  .stat-val { font-size:1.6rem; font-weight:700; line-height:1.2; }

  /* Tasks */
  .tasks-hd { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; flex-wrap:wrap; gap:12px; }
  .tasks-hd h3 { font-size:1rem; font-weight:600; }
  .filters { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:18px; }
  .search-box { display:flex; align-items:center; gap:7px; background:var(--card); border:1px solid var(--border); border-radius:var(--r); padding:7px 11px; min-width:180px; }
  .search-box input { background:none; border:none; outline:none; color:var(--text); font-size:.83rem; flex:1; }
  .search-box:focus-within { border-color:var(--accent); }
  .fsel { padding:7px 11px; background:var(--card); border:1px solid var(--border); border-radius:var(--r); color:var(--text); font-size:.8rem; outline:none; cursor:pointer; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:14px; }
  .task-card { background:var(--card); border:1px solid var(--border); border-radius:var(--rLg); padding:16px; display:flex; flex-direction:column; gap:10px; transition:.15s; }
  .task-card:hover { border-color:#475569; transform:translateY(-1px); box-shadow:0 6px 20px rgba(0,0,0,.3); }
  .tc-head { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; }
  .tc-title { font-size:.92rem; font-weight:600; line-height:1.4; flex:1; }
  .tc-title.done { text-decoration:line-through; color:var(--muted); }
  .tc-actions { display:flex; gap:3px; opacity:0; transition:.15s; }
  .task-card:hover .tc-actions { opacity:1; }
  .act-btn { width:26px; height:26px; border-radius:6px; display:flex; align-items:center; justify-content:center; background:none; border:none; font-size:.8rem; color:var(--muted); transition:.15s; }
  .act-btn:hover { background:var(--hover); color:var(--text); }
  .act-btn.del:hover { background:var(--redSoft); color:var(--red); }
  .tc-desc { font-size:.79rem; color:var(--muted); line-height:1.5; }
  .tc-meta { display:flex; flex-wrap:wrap; gap:5px; align-items:center; }
  .badge { display:inline-flex; align-items:center; gap:3px; padding:3px 8px; border-radius:20px; font-size:.7rem; font-weight:600; text-transform:capitalize; }
  .b-pending { background:var(--yellowSoft); color:var(--yellow); }
  .b-in-progress { background:var(--accentSoft); color:#818cf8; }
  .b-completed { background:var(--greenSoft); color:var(--green); }
  .b-low { background:var(--greenSoft); color:var(--green); }
  .b-medium { background:var(--yellowSoft); color:var(--yellow); }
  .b-high { background:var(--redSoft); color:var(--red); }
  .due { font-size:.72rem; color:var(--dim); margin-left:auto; }
  .due.late { color:var(--red); }
  .status-sel { background:none; border:1px solid var(--border); border-radius:20px; color:var(--muted); font-size:.7rem; padding:3px 8px; cursor:pointer; outline:none; }

  /* Modal */
  .overlay { position:fixed; inset:0; background:rgba(0,0,0,.65); display:flex; align-items:center; justify-content:center; z-index:1000; padding:20px; backdrop-filter:blur(4px); animation:fadeIn .15s; }
  .modal { background:var(--card); border:1px solid var(--border); border-radius:var(--rLg); width:100%; max-width:500px; max-height:90vh; overflow-y:auto; box-shadow:var(--shadow); animation:slideUp .2s; }
  .modal-hd { padding:18px 22px; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; }
  .modal-hd h3 { font-size:1rem; font-weight:600; }
  .close-btn { width:28px; height:28px; border-radius:6px; background:none; border:none; color:var(--muted); font-size:1.1rem; display:flex; align-items:center; justify-content:center; transition:.15s; }
  .close-btn:hover { background:var(--hover); color:var(--text); }
  .modal-body { padding:22px; }
  .modal-ft { padding:14px 22px; border-top:1px solid var(--border); display:flex; justify-content:flex-end; gap:9px; }
  .two-col { display:grid; grid-template-columns:1fr 1fr; gap:13px; }

  /* Misc */
  .spinner { width:32px; height:32px; border:3px solid var(--border); border-top-color:var(--accent); border-radius:50%; animation:spin .8s linear infinite; }
  .center { display:flex; align-items:center; justify-content:center; }
  .full-h { min-height:100vh; }
  .pad-lg { padding:60px 0; }
  .empty { text-align:center; padding:56px 16px; color:var(--muted); }
  .empty .emo { font-size:2.8rem; display:block; margin-bottom:12px; }
  .empty h4 { font-size:.95rem; font-weight:600; margin-bottom:5px; }
  .empty p { font-size:.82rem; color:var(--dim); margin-bottom:18px; }
  .prog-wrap { height:6px; background:var(--hover); border-radius:99px; overflow:hidden; }
  .prog-bar { height:100%; background:var(--accent); border-radius:99px; transition:width .4s; }
  .sec-title { font-size:.78rem; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:.5px; margin-bottom:12px; }
  .row-item { display:flex; align-items:center; gap:10px; padding:10px 13px; background:var(--card); border:1px solid var(--border); border-radius:var(--r); transition:.15s; }
  .row-item:hover { border-color:#475569; }
  .row-title { flex:1; font-size:.86rem; font-weight:500; }
  .row-date { font-size:.73rem; color:var(--dim); }

  @keyframes spin { to { transform:rotate(360deg); } }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes slideUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }

  @media(max-width:900px) { .stats { grid-template-columns:repeat(2,1fr); } }
  @media(max-width:700px) {
    .sidebar { display:none; } .main { margin-left:0; }
    .page { padding:18px 14px; } .grid { grid-template-columns:1fr; }
  }
`;

// ─── AUTH CONTEXT ─────────────────────────────────────────────────────────────
const AuthCtx = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('tf_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    else delete axios.defaults.headers.common['Authorization'];
  }, [token]);

  useEffect(() => {
    (async () => {
      if (token) {
        try {
          const { data } = await axios.get('/api/auth/me');
          setUser(data.user);
        } catch {
          localStorage.removeItem('tf_token');
          setToken(null);
        }
      }
      setLoading(false);
    })();
  }, [token]);

  const login = async (email, password) => {
    const { data } = await axios.post('/api/auth/login', { email, password });
    localStorage.setItem('tf_token', data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const register = async (username, email, password) => {
    const { data } = await axios.post('/api/auth/register', { username, email, password });
    localStorage.setItem('tf_token', data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('tf_token');
    setToken(null);
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, loading, login, register, logout }}>{children}</AuthCtx.Provider>;
};

const useAuth = () => useContext(AuthCtx);

// ─── TASK CONTEXT ─────────────────────────────────────────────────────────────
const TaskCtx = createContext(null);

const TaskProvider = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ status: 'all', priority: 'all', search: '' });

  const fetch = useCallback(async (f) => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      const fi = f || filters;
      if (fi.status !== 'all') p.append('status', fi.status);
      if (fi.priority !== 'all') p.append('priority', fi.priority);
      if (fi.search) p.append('search', fi.search);
      const { data } = await axios.get(`/api/tasks?${p}`);
      setTasks(data.tasks);
      setStats(data.stats);
    } catch { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { if (user) fetch(); }, [user]);

  const createTask = async (d) => {
    const { data } = await axios.post('/api/tasks', d);
    setTasks(p => [data.task, ...p]);
    setStats(p => ({ ...p, total: p.total + 1, [d.status === 'in-progress' ? 'inProgress' : d.status]: p[d.status === 'in-progress' ? 'inProgress' : d.status] + 1 }));
    return data.task;
  };

  const updateTask = async (id, d) => {
    const { data } = await axios.put(`/api/tasks/${id}`, d);
    setTasks(p => p.map(t => t._id === id ? data.task : t));
    return data.task;
  };

  const deleteTask = async (id) => {
    await axios.delete(`/api/tasks/${id}`);
    setTasks(p => p.filter(t => t._id !== id));
    setStats(p => ({ ...p, total: Math.max(0, p.total - 1) }));
  };

  const applyFilters = (nf) => {
    const updated = { ...filters, ...nf };
    setFilters(updated);
    fetch(updated);
  };

  return (
    <TaskCtx.Provider value={{ tasks, stats, loading, filters, createTask, updateTask, deleteTask, applyFilters }}>
      {children}
    </TaskCtx.Provider>
  );
};

const useTask = () => useContext(TaskCtx);

// ─── COMPONENTS ──────────────────────────────────────────────────────────────
const Spinner = ({ full }) => (
  <div className={`center ${full ? 'full-h' : 'pad-lg'}`}>
    <div className="spinner" />
  </div>
);

const Badge = ({ type, label }) => <span className={`badge b-${type}`}>{label}</span>;

const TaskModal = ({ task, onClose, onSubmit }) => {
  const [form, setForm] = useState({
    title: task?.title || '', description: task?.description || '',
    priority: task?.priority || 'medium', status: task?.status || 'pending',
    dueDate: task?.dueDate ? task.dueDate.substring(0, 10) : '',
    category: task?.category || 'General',
  });
  const [saving, setSaving] = useState(false);
  const set = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setSaving(true);
    try { await onSubmit(form); onClose(); }
    finally { setSaving(false); }
  };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-hd">
          <h3>{task ? '✏️ Edit Task' : '➕ New Task'}</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="fg">
              <label>Title *</label>
              <input name="title" className="fc" placeholder="What needs to be done?" value={form.title} onChange={set} required autoFocus />
            </div>
            <div className="fg">
              <label>Description</label>
              <textarea name="description" className="fc" placeholder="Details (optional)" value={form.description} onChange={set} />
            </div>
            <div className="two-col">
              <div className="fg">
                <label>Priority</label>
                <select name="priority" className="fc" value={form.priority} onChange={set}>
                  <option value="low">🟢 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🔴 High</option>
                </select>
              </div>
              <div className="fg">
                <label>Status</label>
                <select name="status" className="fc" value={form.status} onChange={set}>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div className="two-col">
              <div className="fg">
                <label>Due Date</label>
                <input name="dueDate" type="date" className="fc" value={form.dueDate} onChange={set} />
              </div>
              <div className="fg">
                <label>Category</label>
                <input name="category" className="fc" placeholder="e.g. Work" value={form.category} onChange={set} />
              </div>
            </div>
          </div>
          <div className="modal-ft">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving || !form.title.trim()}>
              {saving ? '⏳ Saving...' : task ? '💾 Update' : '✅ Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const TaskCard = ({ task, onEdit }) => {
  const { updateTask, deleteTask } = useTask();

  const changeStatus = async e => {
    try { await updateTask(task._id, { status: e.target.value }); toast.success('Status updated'); }
    catch { toast.error('Failed'); }
  };

  const remove = async () => {
    if (!window.confirm('Delete this task?')) return;
    try { await deleteTask(task._id); toast.success('Task deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  const overdue = task.dueDate && task.status !== 'completed' && new Date(task.dueDate) < new Date();

  return (
    <div className="task-card">
      <div className="tc-head">
        <span className={`tc-title ${task.status === 'completed' ? 'done' : ''}`}>{task.title}</span>
        <div className="tc-actions">
          <button className="act-btn" onClick={() => onEdit(task)}>✏️</button>
          <button className="act-btn del" onClick={remove}>🗑️</button>
        </div>
      </div>
      {task.description && <p className="tc-desc">{task.description}</p>}
      <div className="tc-meta">
        <Badge type={task.priority} label={task.priority} />
        <Badge type={task.status} label={task.status} />
        {task.dueDate && (
          <span className={`due ${overdue ? 'late' : ''}`}>
            📅 {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            {overdue && ' ⚠️'}
          </span>
        )}
      </div>
      <select className="status-sel" value={task.status} onChange={changeStatus}>
        <option value="pending">Set: Pending</option>
        <option value="in-progress">Set: In Progress</option>
        <option value="completed">Set: Completed</option>
      </select>
    </div>
  );
};

const Layout = ({ children, title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const nav = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/tasks', icon: '✅', label: 'My Tasks' },
    { path: '/profile', icon: '👤', label: 'Profile' },
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">⚡ TaskFlow</div>
        <nav className="sidebar-nav">
          {nav.map(n => (
            <button key={n.path} className={`nav-btn ${location.pathname === n.path ? 'active' : ''}`} onClick={() => navigate(n.path)}>
              <span>{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-row">
            <div className="avatar">{user?.username?.[0]?.toUpperCase()}</div>
            <div><div className="u-name">{user?.username}</div><div className="u-role">{user?.role}</div></div>
          </div>
          <button className="logout-btn" onClick={() => { logout(); toast.success('Logged out'); navigate('/login'); }}>
            🚪 Logout
          </button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <h2>{title}</h2>
          <span style={{ fontSize: '.8rem', color: 'var(--muted)' }}>👋 Hi, {user?.username}</span>
        </header>
        <main className="page">{children}</main>
      </div>
    </div>
  );
};

// ─── PAGES ────────────────────────────────────────────────────────────────────
const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const set = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setLoading(true);
    try { await login(form.email, form.password); toast.success('Welcome back! 👋'); navigate('/dashboard'); }
    catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <div className="auth-logo">⚡</div>
        <h2>Welcome back</h2>
        <p>Log in to your TaskFlow account</p>
        <form onSubmit={submit}>
          <div className="fg"><label>Email</label><input name="email" type="email" className="fc" placeholder="you@example.com" value={form.email} onChange={set} required autoFocus /></div>
          <div className="fg"><label>Password</label><input name="password" type="password" className="fc" placeholder="••••••••" value={form.password} onChange={set} required /></div>
          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 6 }}>
            {loading ? '⏳ Logging in...' : '→ Log In'}
          </button>
        </form>
        <p className="auth-foot">No account? <a onClick={() => navigate('/register')}>Create one</a></p>
      </div>
    </div>
  );
};

const Register = () => {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const set = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try { await register(form.username, form.email, form.password); toast.success('Account created! 🎉'); navigate('/dashboard'); }
    catch (err) { toast.error(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <div className="auth-logo">⚡</div>
        <h2>Create account</h2>
        <p>Start managing tasks with TaskFlow</p>
        <form onSubmit={submit}>
          <div className="fg"><label>Username</label><input name="username" className="fc" placeholder="Choose a username" value={form.username} onChange={set} required autoFocus /></div>
          <div className="fg"><label>Email</label><input name="email" type="email" className="fc" placeholder="you@example.com" value={form.email} onChange={set} required /></div>
          <div className="fg"><label>Password</label><input name="password" type="password" className="fc" placeholder="Min 6 characters" value={form.password} onChange={set} required minLength={6} /></div>
          <div className="fg"><label>Confirm Password</label><input name="confirm" type="password" className="fc" placeholder="Repeat password" value={form.confirm} onChange={set} required /></div>
          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 6 }}>
            {loading ? '⏳ Creating...' : '→ Create Account'}
          </button>
        </form>
        <p className="auth-foot">Already have an account? <a onClick={() => navigate('/login')}>Log in</a></p>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { tasks, stats, loading, createTask } = useTask();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [modal, setModal] = useState(false);
  const rate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

  const handleCreate = async (d) => {
    try { await createTask(d); toast.success('Task created! ✅'); }
    catch { toast.error('Failed to create task'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 3 }}>Good {greet}, {user?.username} 👋</h2>
          <p style={{ color: 'var(--muted)', fontSize: '.88rem' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>＋ New Task</button>
      </div>

      <div className="stats">
        {[
          { icon: '📋', cls: 'si-blue', label: 'Total', val: stats.total },
          { icon: '⏳', cls: 'si-yellow', label: 'Pending', val: stats.pending },
          { icon: '🔄', cls: 'si-purple', label: 'In Progress', val: stats.inProgress },
          { icon: '✅', cls: 'si-green', label: 'Completed', val: stats.completed },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
            <div><div className="stat-label">{s.label}</div><div className="stat-val">{s.val}</div></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 26 }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--rLg)', padding: 20 }}>
          <div className="sec-title">Completion Rate</div>
          <div style={{ fontSize: '2.2rem', fontWeight: 700, marginBottom: 10, color: rate > 70 ? 'var(--green)' : rate > 40 ? 'var(--yellow)' : 'var(--text)' }}>{rate}%</div>
          <div className="prog-wrap"><div className="prog-bar" style={{ width: `${rate}%` }} /></div>
          <p style={{ fontSize: '.75rem', color: 'var(--dim)', marginTop: 7 }}>{stats.completed} of {stats.total} tasks complete</p>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--rLg)', padding: 20 }}>
          <div className="sec-title">By Priority</div>
          {[['high', '🔴', 'var(--red)'], ['medium', '🟡', 'var(--yellow)'], ['low', '🟢', 'var(--green)']].map(([p, ico, color]) => {
            const count = tasks.filter(t => t.priority === p).length;
            return (
              <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 10 }}>
                <span>{ico}</span>
                <span style={{ fontSize: '.8rem', color: 'var(--muted)', width: 52, textTransform: 'capitalize' }}>{p}</span>
                <div style={{ flex: 1, height: 5, background: 'var(--hover)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: color, borderRadius: 99, width: stats.total > 0 ? `${(count / stats.total) * 100}%` : '0%', transition: 'width .4s' }} />
                </div>
                <span style={{ fontSize: '.78rem', fontWeight: 600, minWidth: 18 }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div className="sec-title" style={{ marginBottom: 0 }}>Recent Tasks</div>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tasks')}>View all →</button>
      </div>

      {loading ? <Spinner /> : tasks.length === 0 ? (
        <div className="empty"><span className="emo">📭</span><h4>No tasks yet</h4><p>Create your first task</p><button className="btn btn-primary" onClick={() => setModal(true)}>＋ Create Task</button></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {tasks.slice(0, 5).map(t => (
            <div key={t._id} className="row-item">
              <Badge type={t.status} label={t.status === 'completed' ? '✅' : t.status === 'in-progress' ? '🔄' : '⏳'} />
              <span className="row-title" style={t.status === 'completed' ? { textDecoration: 'line-through', color: 'var(--muted)' } : {}}>{t.title}</span>
              <Badge type={t.priority} label={t.priority} />
              <span className="row-date">{new Date(t.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
          ))}
        </div>
      )}
      {modal && <TaskModal onClose={() => setModal(false)} onSubmit={handleCreate} />}
    </div>
  );
};

const Tasks = () => {
  const { tasks, stats, loading, filters, createTask, updateTask, applyFilters } = useTask();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');

  const onSearch = e => {
    setSearch(e.target.value);
    clearTimeout(window._st);
    window._st = setTimeout(() => applyFilters({ search: e.target.value }), 400);
  };

  const openEdit = t => { setEditing(t); setModal(true); };
  const closeModal = () => { setModal(false); setEditing(null); };

  const handleCreate = async d => {
    try { await createTask(d); toast.success('Task created! ✅'); }
    catch { toast.error('Failed'); }
  };

  const handleUpdate = async d => {
    try { await updateTask(editing._id, d); toast.success('Task updated ✏️'); }
    catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="tasks-hd">
        <div><h3>All Tasks</h3><p style={{ fontSize: '.78rem', color: 'var(--muted)', marginTop: 2 }}>{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p></div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>＋ New Task</button>
      </div>

      <div className="filters">
        <div className="search-box" style={{ flex: 1 }}>
          <span>🔍</span>
          <input placeholder="Search tasks..." value={search} onChange={onSearch} />
          {search && <button style={{ background: 'none', border: 'none', color: 'var(--dim)', cursor: 'pointer' }} onClick={() => { setSearch(''); applyFilters({ search: '' }); }}>×</button>}
        </div>
        <select className="fsel" value={filters.status} onChange={e => applyFilters({ status: e.target.value })}>
          <option value="all">All Status</option>
          <option value="pending">⏳ Pending</option>
          <option value="in-progress">🔄 In Progress</option>
          <option value="completed">✅ Completed</option>
        </select>
        <select className="fsel" value={filters.priority} onChange={e => applyFilters({ priority: e.target.value })}>
          <option value="all">All Priority</option>
          <option value="high">🔴 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: 7, marginBottom: 18, flexWrap: 'wrap' }}>
        {[['Total', stats.total, 'var(--blue)'], ['Pending', stats.pending, 'var(--yellow)'], ['In Progress', stats.inProgress, '#818cf8'], ['Done', stats.completed, 'var(--green)']].map(([l, v, c]) => (
          <div key={l} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 13px', fontSize: '.78rem', display: 'flex', gap: 6 }}>
            <span style={{ fontWeight: 700, color: c }}>{v}</span><span style={{ color: 'var(--muted)' }}>{l}</span>
          </div>
        ))}
      </div>

      {loading ? <Spinner /> : tasks.length === 0 ? (
        <div className="empty"><span className="emo">📭</span><h4>No tasks found</h4><p>Try adjusting filters or create a new task</p><button className="btn btn-primary" onClick={() => setModal(true)}>＋ Create Task</button></div>
      ) : (
        <div className="grid">{tasks.map(t => <TaskCard key={t._id} task={t} onEdit={openEdit} />)}</div>
      )}

      {modal && <TaskModal task={editing} onClose={closeModal} onSubmit={editing ? handleUpdate : handleCreate} />}
    </div>
  );
};

const Profile = () => {
  const { user } = useAuth();
  const { stats } = useTask();
  const [form, setForm] = useState({ username: user?.username || '', email: user?.email || '', password: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const set = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const rate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const submit = async e => {
    e.preventDefault();
    if (form.password && form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      const payload = { username: form.username, email: form.email };
      if (form.password) payload.password = form.password;
      await axios.put('/api/users/profile', payload);
      toast.success('Profile updated ✅');
      setForm(p => ({ ...p, password: '', confirm: '' }));
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, alignItems: 'start' }}>
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--rLg)', padding: 28 }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', fontWeight: 700, marginBottom: 16 }}>
          {user?.username?.[0]?.toUpperCase()}
        </div>
        <h3 style={{ fontWeight: 700, marginBottom: 3 }}>{user?.username}</h3>
        <p style={{ color: 'var(--muted)', fontSize: '.83rem', marginBottom: 22 }}>{user?.email}</p>
        <form onSubmit={submit}>
          <div className="fg"><label>Username</label><input name="username" className="fc" value={form.username} onChange={set} required /></div>
          <div className="fg"><label>Email</label><input name="email" type="email" className="fc" value={form.email} onChange={set} required /></div>
          <div className="fg"><label>New Password <span style={{ color: 'var(--dim)', fontWeight: 400 }}>(optional)</span></label><input name="password" type="password" className="fc" placeholder="••••••••" value={form.password} onChange={set} /></div>
          {form.password && <div className="fg"><label>Confirm Password</label><input name="confirm" type="password" className="fc" placeholder="••••••••" value={form.confirm} onChange={set} /></div>}
          <button type="submit" className="btn btn-primary btn-full" disabled={saving}>{saving ? '⏳ Saving...' : '💾 Save Changes'}</button>
        </form>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--rLg)', padding: 20 }}>
          <div className="sec-title">Your Stats</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[['📋', 'Total', stats.total], ['✅', 'Done', stats.completed], ['🔄', 'In Progress', stats.inProgress], ['⏳', 'Pending', stats.pending]].map(([ico, l, v]) => (
              <div key={l} style={{ background: 'var(--hover)', borderRadius: 9, padding: '13px 15px' }}>
                <div style={{ fontSize: '1.2rem', marginBottom: 3 }}>{ico}</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{v}</div>
                <div style={{ fontSize: '.73rem', color: 'var(--muted)' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--rLg)', padding: 20 }}>
          <div className="sec-title">Completion Rate</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 9, color: rate > 70 ? 'var(--green)' : 'var(--yellow)' }}>{rate}%</div>
          <div className="prog-wrap"><div className="prog-bar" style={{ width: `${rate}%` }} /></div>
        </div>
      </div>
    </div>
  );
};

// ─── APP ─────────────────────────────────────────────────────────────────────
const Guard = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner full />;
  return user ? children : <Navigate to="/login" replace />;
};

const Public = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner full />;
  return !user ? children : <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <>
      <style>{css}</style>
      <AuthProvider>
        <TaskProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/login" element={<Public><Login /></Public>} />
              <Route path="/register" element={<Public><Register /></Public>} />
              <Route path="/dashboard" element={<Guard><Layout title="Dashboard"><Dashboard /></Layout></Guard>} />
              <Route path="/tasks" element={<Guard><Layout title="My Tasks"><Tasks /></Layout></Guard>} />
              <Route path="/profile" element={<Guard><Layout title="Profile"><Profile /></Layout></Guard>} />
            </Routes>
          </BrowserRouter>
          <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f8fafc', border: '1px solid #334155' } }} />
        </TaskProvider>
      </AuthProvider>
    </>
  );
}
