import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { Activity, CalendarDays, LogOut, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import api from "./api";

function AuthPage({ mode, onAuth }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const register = mode === "register";

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const { data } = await api.post(`/auth/${register ? "register" : "login"}`, form);
      onAuth(data.user); navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to connect. Check that the backend is running.");
    } finally { setBusy(false); }
  }

  return <main className="auth-shell">
    <section className="auth-info">
      <div className="brand"><span className="brand-icon"><Activity/></span> MediCare</div>
      <div className="info-copy">
        <span className="eyebrow">YOUR HEALTH, IN GOOD HANDS</span>
        <h1>Care that puts<br/>you first.</h1>
        <p>A simple, secure place to manage your appointments and stay connected with your care team.</p>
        <div className="trust"><ShieldCheck size={18}/> Your account is protected with secure authentication.</div>
      </div>
      <span className="info-foot">MediCare Patient Portal · Demo application</span>
    </section>
    <section className="auth-form-wrap">
      <div className="mobile-brand brand"><span className="brand-icon"><Activity/></span> MediCare</div>
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">{register ? "GET STARTED" : "WELCOME BACK"}</span>
        <h2>{register ? "Create your account" : "Sign in to your account"}</h2>
        <p className="muted">{register ? "Enter your details to join the patient portal." : "Your health dashboard is just a sign-in away."}</p>
        {register && <label>Full name<input required minLength="2" maxLength="80" autoComplete="name" placeholder="Your full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}
        <label>Email address<input required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
        <label>Password<input required type="password" minLength="8" autoComplete={register ? "new-password" : "current-password"} placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="primary-btn" disabled={busy}>{busy ? "Please wait..." : register ? "Create account" : "Sign in"}</button>
        <p className="switch">{register ? "Already have an account?" : "New to MediCare?"} <Link to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create account"}</Link></p>
        <p className="fine-print"><ShieldCheck size={14}/> Demo only. Do not enter real medical or sensitive information.</p>
      </form>
    </section>
  </main>;
}

function Dashboard({ user, onLogout }) {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ department: "General Medicine", date: "", reason: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try { const { data } = await api.get("/appointments"); setAppointments(data.appointments); }
    catch { setError("Could not load appointments."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function book(e) {
    e.preventDefault(); setMessage(""); setError("");
    try {
      await api.post("/appointments", form);
      setMessage("Appointment request saved successfully.");
      setForm({ department: "General Medicine", date: "", reason: "" });
      load();
    } catch (err) { setError(err.response?.data?.message || "Could not book appointment."); }
  }

  return <div className="dashboard">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Activity/></span> MediCare</div>
      <div className="side-link active"><CalendarDays size={18}/> Overview</div>
      <div className="side-link"><UserRound size={18}/> Patient portal</div>
      <div className="side-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div className="user-mini"><b>{user.name}</b><small>Patient account</small></div><button className="icon-btn" title="Logout" onClick={onLogout}><LogOut size={18}/></button></div>
    </aside>
    <main className="dash-main">
      <header className="topbar"><div><span className="eyebrow">PATIENT PORTAL</span><h1>Good day, {user.name?.split(" ")[0]}.</h1></div><div className="secure-pill"><ShieldCheck size={16}/> Secure session</div></header>
      <section className="welcome-card"><div><span className="eyebrow light">YOUR HEALTH JOURNEY</span><h2>Taking care of your health starts here.</h2><p>Manage your appointment requests in one convenient place.</p></div><div className="welcome-icon"><Stethoscope size={52}/></div></section>
      <div className="section-heading"><div><h2>Book an appointment</h2><p className="muted">Send a request to the hospital team.</p></div></div>
      <form className="booking-card" onSubmit={book}>
        <label>Department<select value={form.department} onChange={e=>setForm({...form,department:e.target.value})}><option>General Medicine</option><option>Cardiology</option><option>Dermatology</option><option>Orthopedics</option><option>Pediatrics</option></select></label>
        <label>Preferred date<input required type="date" min={new Date().toISOString().slice(0,10)} value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label>
        <label className="full">Reason for visit<textarea required maxLength="500" rows="3" placeholder="Briefly describe why you need an appointment" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/></label>
        <div className="form-actions"><span className="muted">Your request will be saved to your account.</span><button className="primary-btn">Request appointment</button></div>
      </form>
      {message && <p className="success">{message}</p>}{error && <p className="error">{error}</p>}
      <div className="section-heading"><div><h2>Your appointments</h2><p className="muted">Recent appointment requests</p></div><span className="count">{appointments.length} total</span></div>
      <section className="appointments">
        {loading ? <p className="muted">Loading appointments...</p> : appointments.length === 0 ? <div className="empty"><CalendarDays size={28}/><b>No appointments yet</b><span>Appointment requests will appear here.</span></div> : appointments.map(a=><article className="appointment" key={a._id}><div className="date-tile"><b>{new Date(a.date).getDate()}</b><small>{new Date(a.date).toLocaleString("en",{month:"short"})}</small></div><div className="appointment-info"><b>{a.department}</b><span>{a.reason}</span></div><span className="status">{a.status}</span></article>)}
      </section>
      <footer className="footer">MediCare demo portal · For learning purposes only</footer>
    </main>
  </div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => { api.get("/auth/me").then(r=>setUser(r.data.user)).catch(()=>setUser(null)).finally(()=>setChecking(false)); }, []);
  async function logout() { try { await api.post("/auth/logout"); } finally { setUser(null); } }
  if (checking) return <div className="loading">Loading MediCare...</div>;
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/dashboard"/> : <AuthPage mode="login" onAuth={setUser}/>}/>
    <Route path="/register" element={user ? <Navigate to="/dashboard"/> : <AuthPage mode="register" onAuth={setUser}/>}/>
    <Route path="/dashboard" element={user ? <Dashboard user={user} onLogout={logout}/> : <Navigate to="/login"/>}/>
    <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"}/>}/>
  </Routes>;
}