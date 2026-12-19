const STATUS_STYLES = {
  Placed: 'border-sky-200 bg-sky-50 text-sky-800',
  Processing: 'border-amber-200 bg-amber-50 text-amber-800',
  Shipped: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  Delivered: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Cancelled: 'border-red-200 bg-red-50 text-red-700',
};

export default function OrderStatusBadge({ status = 'Placed' }) {
  const style = STATUS_STYLES[status] || 'border-slate-200 bg-slate-50 text-slate-700';

  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${style}`}
    >
      {status}
    </span>
  );
}
