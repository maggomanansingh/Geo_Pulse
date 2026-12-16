import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Radio, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  if (user) return <Navigate to={location.state?.from || '/'} replace />;
  const isSignup = mode === 'signup';
  async function submit(e) { e.preventDefault(); setError(''); try { if (isSignup) await signup(form); else await login(form); navigate('/'); } catch (err) { setError(err.message); } }
  return <div className="auth-shell"><div className="auth-visual"><div className="auth-brand"><div className="brand-mark"><Radio size={22} /></div><span>GeoPulse Live Tracking</span></div><div className="auth-copy"><p className="eyebrow">CONNECTED FIELD INTELLIGENCE</p><h1>Know where your assets are. <em>In real time.</em></h1><p>GPS, altitude and 3-axis acceleration unified in one private tracking workspace.</p><div className="auth-points"><span><ShieldCheck size={16} /> Session-based secure login</span><span><ShieldCheck size={16} /> User-owned devices</span><span><ShieldCheck size={16} /> 5 km geofence alerts</span></div></div></div><div className="auth-card"><p className="eyebrow">{isSignup ? 'GET STARTED' : 'WELCOME BACK'}</p><h2>{isSignup ? 'Create your workspace' : 'Sign in to your workspace'}</h2><p className="muted">{isSignup ? 'Register once, then connect your own receiver and transmitters.' : 'Continue monitoring your connected hardware.'}</p>{error && <div className="error-box">{error}</div>}<form onSubmit={submit}>{isSignup && <label>Full name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" required /></label>}<label>Email<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></label><label>Password<input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="6+ characters" required /></label><button className="primary-btn" type="submit">{isSignup ? 'Create account' : 'Sign in'}</button></form><button className="link-btn" onClick={() => navigate(isSignup ? '/login' : '/signup')}>{isSignup ? 'Already have an account? Sign in' : 'New here? Create an account'}</button></div></div>;
}
