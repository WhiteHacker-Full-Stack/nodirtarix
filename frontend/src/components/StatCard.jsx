export function StatCard({ label, value, accent = "from-brand-500 to-cyan-400" }) {
  return (
    <div className="glass-card overflow-hidden p-5 shadow-panel">
      <div className={`mb-4 h-1.5 rounded-full bg-gradient-to-r ${accent}`} />
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}

