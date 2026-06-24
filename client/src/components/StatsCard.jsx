export default function StatsCard({ label, value, icon }) {
  return (
    <div className="rounded-xl bg-dark-700/50 border border-dark-600/50 p-5 transition-all hover:border-accent-primary/30 hover:bg-dark-700/70">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-dark-300 text-sm font-medium mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-lg bg-accent-primary/10 flex items-center justify-center text-accent-secondary text-lg font-semibold">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
