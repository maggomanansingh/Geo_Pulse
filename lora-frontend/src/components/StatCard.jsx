export default function StatCard({ icon: Icon, label, value, hint, tone = '' }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={18}/></div><div><span>{label}</span><strong>{value}</strong><small>{hint}</small></div></div>;
}
