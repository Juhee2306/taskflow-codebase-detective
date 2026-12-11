import React,{ Fragment, useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import api from "./api";

function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@taskflow.local");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (isRegistering && !name.trim()) {
      setError("Name is required");
      return;
    }
    try {
      if (isRegistering) {
        await api.post("/auth/register", { name, email, password });
        setSuccess("Registration successful. Please sign in.");
        setIsRegistering(false);
        setPassword("");
      } else {
        const { data } = await api.post("/auth/login", { email, password });
        localStorage.setItem("taskflow_token", data.token);
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || (isRegistering ? "Registration failed" : "Login failed"));
    }
  }
  function toggleMode() {
    setError("");
    setSuccess("");
    if (!isRegistering) {
      setName("");
      setEmail("");
      setPassword("");
    } else {
      setPassword("");
    }
    setIsRegistering(!isRegistering);
  }

  return <div className="auth-card"><h1>{isRegistering ? "Create your account" : "Welcome to TaskFlow"}</h1><p>{isRegistering ? "Register to start managing your projects." : "Sign in to manage your projects."}</p>
    <form onSubmit={submit}>
      {isRegistering && <label>Name<input value={name} onChange={e=>setName(e.target.value)} required /></label>}
      <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
      <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
      {error && <p className="error">{error}</p>}
      {success && <p role="status">{success}</p>}
      <button>{isRegistering ? "Create account" : "Sign in"}</button>
    </form>
    <button className="secondary" type="button" onClick={toggleMode}>{isRegistering ? "Already have an account? Sign in" : "Create an account"}</button>
    {!isRegistering && <small>Training demo: admin@taskflow.local / Admin123!</small>}
  </div>;
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectError, setProjectError] = useState("");
  const [projectSuccess, setProjectSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [taskEditError, setTaskEditError] = useState("");
  const [commentsByTask, setCommentsByTask] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [commentErrors, setCommentErrors] = useState({});
  const [expandedComments, setExpandedComments] = useState({});

  async function load() {
    try {
      const [s, t, p] = await Promise.all([api.get("/dashboard"), api.get("/tasks"), api.get("/projects")]);
      setStats(s.data); setTasks(t.data); setProjects(p.data);
      if (!project && p.data.length) setProject(p.data[0]._id);
    } catch (err) { setError(err.response?.data?.message || "Could not load dashboard"); }
  }
  useEffect(() => { load(); }, []);

  async function addTask(e) {
    e.preventDefault();
    try {
      await api.post("/tasks", { title, project });
      setTitle(""); load();
    } catch (err) { setError(err.response?.data?.message || "Could not create task"); }
  }
  async function addProject(e) {
    e.preventDefault();
    setProjectError("");
    setProjectSuccess("");
    try {
      await api.post("/projects", { name: projectName, description: projectDescription });
      setProjectName("");
      setProjectDescription("");
      await load();
      setProjectSuccess("Project created successfully.");
    } catch (err) { setProjectError(err.response?.data?.message || "Could not create project"); }
  }
  async function completeTask(task) {
    try { await api.put(`/tasks/${task._id}`, { status: "done" }); load(); }
    catch (err) { setError(err.response?.data?.message || "Could not update task"); }
  }
  async function removeTask(id) {
    try { await api.delete(`/tasks/${id}`); load(); }
    catch (err) { setError(err.response?.data?.message || "Could not delete task"); }
  }
  function editTask(task) {
    setTaskEditError("");
    setEditingTask({
      _id: task._id,
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    });
  }
  async function saveTaskEdit(e) {
    e.preventDefault();
    setTaskEditError("");
    try {
      await api.put(`/tasks/${editingTask._id}`, {
        title: editingTask.title,
        description: editingTask.description,
        status: editingTask.status,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate || null
      });
      setEditingTask(null);
      await load();
    } catch (err) { setTaskEditError(err.response?.data?.message || "Could not save task"); }
  }
  async function toggleComments(taskId) {
    const isExpanded = !expandedComments[taskId];
    setExpandedComments(current => ({ ...current, [taskId]: isExpanded }));
    if (!isExpanded) return;
    try {
      const { data } = await api.get(`/tasks/${taskId}/comments`);
      setCommentsByTask(current => ({ ...current, [taskId]: data }));
    } catch (err) {
      setCommentErrors(current => ({ ...current, [taskId]: err.response?.data?.message || "Could not load comments" }));
    }
  }
  async function addComment(e, taskId) {
    e.preventDefault();
    const body = (commentDrafts[taskId] || "").trim();
    if (!body) {
      setCommentErrors(current => ({ ...current, [taskId]: "Comment cannot be empty" }));
      return;
    }
    setCommentErrors(current => ({ ...current, [taskId]: "" }));
    try {
      await api.post(`/tasks/${taskId}/comments`, { body });
      const { data } = await api.get(`/tasks/${taskId}/comments`);
      setCommentsByTask(current => ({ ...current, [taskId]: data }));
      setCommentDrafts(current => ({ ...current, [taskId]: "" }));
    } catch (err) {
      setCommentErrors(current => ({ ...current, [taskId]: err.response?.data?.message || "Could not add comment" }));
    }
  }
  const visibleTasks = tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  return <main className="container">
    <section className="hero"><div><p className="eyebrow">WORKSPACE OVERVIEW</p><h1>Your work, in one place.</h1><p>Plan projects, track tasks and keep your team moving.</p></div><div className="hero-mark">TF</div></section>
    {error && <p className="error">{error}</p>}
    <section className="stats">
      <div className="stat"><span>Total tasks</span><strong>{stats?.total ?? "—"}</strong></div>
      <div className="stat"><span>Completed</span><strong>{stats?.completed ?? "—"}</strong></div>
      <div className="stat"><span>In progress</span><strong>{stats?.inProgress ?? "—"}</strong></div>
      <div className="stat"><span>Completion</span><strong>{stats?.completionRate ?? 0}%</strong></div>
    </section>
    <section className="panel">
      <div className="section-head"><div><p className="eyebrow">TASK MANAGEMENT</p><h2>Tasks</h2></div>
        <input className="search" placeholder="Search tasks..." value={search} onChange={e=>setSearch(e.target.value)} /></div>
      <form className="new-task" onSubmit={addTask}>
        <input placeholder="What needs to be done?" value={title} onChange={e=>setTitle(e.target.value)} required />
        <select value={project} onChange={e=>setProject(e.target.value)}>{projects.map(p=><option key={p._id} value={p._id}>{p.name}</option>)}</select>
        <button>Add task</button>
      </form>
      <div className="task-list">{visibleTasks.map(task=><Fragment key={task._id}><article className="task">
        <div><strong>{task.title}</strong><p>{task.project?.name || "Project"} · {task.assignee?.name || "Unassigned"}</p></div>
        <span className={`status ${task.status}`}>{task.status}</span>
        <div className="actions" style={{ flexWrap: "wrap" }}><button className="secondary" onClick={()=>editTask(task)}>Edit</button><button className="secondary" onClick={()=>completeTask(task)}>Complete</button><button className="danger" onClick={()=>removeTask(task._id)}>Delete</button><button className="secondary" onClick={()=>toggleComments(task._id)}>{expandedComments[task._id] ? "Hide comments" : "Comments"}</button></div>
      </article>
      {editingTask?._id === task._id && <form className="new-task" onSubmit={saveTaskEdit}>
        <input aria-label="Task title" value={editingTask.title} onChange={e=>setEditingTask(current=>({...current,title:e.target.value}))} required />
        <input aria-label="Description" placeholder="Description" value={editingTask.description} onChange={e=>setEditingTask(current=>({...current,description:e.target.value}))} />
        <select aria-label="Status" value={editingTask.status} onChange={e=>setEditingTask(current=>({...current,status:e.target.value}))}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option></select>
        <select aria-label="Priority" value={editingTask.priority} onChange={e=>setEditingTask(current=>({...current,priority:e.target.value}))}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
        <input aria-label="Due date" type="date" value={editingTask.dueDate} onChange={e=>setEditingTask(current=>({...current,dueDate:e.target.value}))} />
        <button>Save changes</button><button className="secondary" type="button" onClick={()=>setEditingTask(null)}>Cancel</button>
        {taskEditError && <p className="error">{taskEditError}</p>}
      </form>}
      {expandedComments[task._id] && <div className="task-comments">
        {(commentsByTask[task._id] || []).map(comment=><p key={comment._id}><strong>{comment.author?.name || "User"}:</strong> {comment.body}</p>)}
        <form className="new-task" onSubmit={e=>addComment(e,task._id)}>
          <input aria-label="New comment" placeholder="Write a comment" value={commentDrafts[task._id] || ""} onChange={e=>setCommentDrafts(current=>({...current,[task._id]:e.target.value}))} required />
          <button>Add comment</button>
        </form>
        {commentErrors[task._id] && <p className="error">{commentErrors[task._id]}</p>}
      </div>}
      </Fragment>)}
      {!visibleTasks.length && <p className="empty">No tasks found.</p>}</div>
    </section>
    <section className="panel projects"><p className="eyebrow">YOUR WORKSPACES</p><h2>Projects</h2>
      <form className="new-task" onSubmit={addProject}>
        <input placeholder="Project name" value={projectName} onChange={e=>setProjectName(e.target.value)} required />
        <input placeholder="Description (optional)" value={projectDescription} onChange={e=>setProjectDescription(e.target.value)} />
        <button>Create project</button>
      </form>
      {projectError && <p className="error">{projectError}</p>}
      {projectSuccess && <p role="status">{projectSuccess}</p>}
      {projects.map(p=><div className="project-row" key={p._id}><div><strong>{p.name}</strong><p>{p.description}</p></div><span>{p.owner?.name || "Owner"}</span></div>)}
    </section>
  </main>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  function logout() { localStorage.removeItem("taskflow_token"); setUser(null); navigate("/"); }
  return <><header className="topbar"><Link to="/" className="brand"><span>TF</span> TaskFlow</Link>
    <div className="top-actions">{user ? <><span className="user-label">{user.name} · {user.role}</span><button className="secondary" onClick={logout}>Sign out</button></> : <span className="user-label">Codebase Detective Challenge</span>}</div>
  </header>
  <Routes><Route path="/" element={user ? <Dashboard /> : <Login onLogin={setUser} />} /><Route path="*" element={<Navigate to="/" />} /></Routes>
  </>;
}
