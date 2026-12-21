export default function StatCard({ label, value, prefix = "" }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-brand/10">
      <p className="text-sm text-ink/70">{label}</p>
      <p className="mt-2 font-display font-extrabold text-3xl text-brand">{prefix}{value}</p>
    </div>
  );
}
