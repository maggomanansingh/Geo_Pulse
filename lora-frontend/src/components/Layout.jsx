import { NavLink, Outlet } from 'react-router-dom';
import { Bell, Boxes, LayoutDashboard, LogOut, Radio, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../hooks/useDashboard';

export default function Layout() {
  const { user, logout } = useAuth();
  const { data } = useDashboard(Boolean(user));
  const nav = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/devices', label: 'Devices', icon: Boxes },
    { to: '/alerts', label: 'Alerts', icon: Bell },
  ];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Radio size={20}/></div><div><strong>GeoPulse</strong><span>Live Tracking</span></div></div>
      <div className="made-by-badge">
          <span className="made-by-flame">🔥</span>
          <span className="made-by-text">
            <span className="made-by-label">Built by</span>
            <span className="made-by-name">Phoenix TechBuilders</span>
          </span>
        </div>
      
      <nav>{nav.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}><Icon size={18}/><span>{label}</span>{label === 'Alerts' && data.unreadAlerts > 0 && <b className="nav-badge">{data.unreadAlerts}</b>}</NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="profile-mini"><div className="avatar">{user?.name?.slice(0,1).toUpperCase()}</div><div><strong>{user?.name}</strong><span>{user?.email}</span></div></div>
        <button className="ghost-btn" onClick={logout}><LogOut size={17}/> Sign out</button>
        
      </div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="mobile-title">GeoPulse</div><div className="system-pill"><span className="pulse-dot"/> System online</div><div className="topbar-user"><UserRound size={18}/>{user?.name}</div></header><Outlet /></main>
  </div>;
}
