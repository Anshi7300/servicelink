const colors = {
  PENDING: "bg-amber-100 text-amber-800", QUOTE_SENT: "bg-blue-100 text-blue-800", ACCEPTED: "bg-green-100 text-green-800",
  APPROVED: "bg-green-100 text-green-800", CONFIRMED: "bg-green-100 text-green-800", IN_PROGRESS: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-brand-light text-brand-dark", REJECTED: "bg-red-100 text-red-800", CANCELLED: "bg-gray-200 text-gray-700", OPEN: "bg-amber-100 text-amber-800", IN_REVIEW: "bg-blue-100 text-blue-800", RESOLVED: "bg-green-100 text-green-800",
};
export default function StatusBadge({ status }) {
  return <span className={`text-xs font-bold px-2 py-1 rounded ${colors[status] || "bg-gray-200"}`}>{status.replace("_", " ")}</span>;
}
