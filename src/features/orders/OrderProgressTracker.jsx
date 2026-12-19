import { Check, XCircle } from 'lucide-react';
import { ORDER_STATUS_STEPS } from '../../services/orderService';

export default function OrderProgressTracker({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2.5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
        <XCircle className="h-4 w-4 shrink-0 text-red-700" />
        <span>This order has been cancelled.</span>
      </div>
    );
  }

  const currentIdx = Math.max(0, ORDER_STATUS_STEPS.indexOf(status));

  return (
    <div aria-label="Order progress" className="py-2">
      <div className="grid grid-cols-4 gap-2">
        {ORDER_STATUS_STEPS.map((step, idx) => {
          const completed = idx <= currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={step} className="flex flex-col items-center text-center">
              <div className="relative flex w-full items-center justify-center">
                {idx > 0 && (
                  <div
                    className={`absolute right-1/2 top-1/2 h-0.5 w-full -translate-y-1/2 ${
                      completed ? 'bg-[#2c4152]' : 'bg-slate-200'
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold ${
                    completed
                      ? 'border-[#2c4152] bg-[#2c4152] text-white'
                      : 'border-slate-300 bg-white text-slate-400'
                  }`}
                >
                  {completed ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
              </div>
              <span
                className={`mt-2 text-[11px] font-semibold ${
                  active ? 'text-[#2c4152]' : completed ? 'text-slate-700' : 'text-slate-400'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
