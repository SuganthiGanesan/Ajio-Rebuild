import { Check, CreditCard, Info } from 'lucide-react';
import { PAYMENT_METHODS } from '../../services/checkoutService';

export default function PaymentMethodSection({ selectedMethod, onSelectMethod }) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <CreditCard className="h-4 w-4 text-[#2c4152]" />
        <h2 className="text-base font-bold text-[#2c4152]">Payment Method</h2>
      </div>

      <div className="mt-4 space-y-3">
        {PAYMENT_METHODS.map((method) => {
          const isSelected = selectedMethod === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod(method.id)}
              aria-pressed={isSelected}
              className={`flex w-full items-start gap-3 rounded-sm border p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#2c4152] bg-[#f8fafc] ring-1 ring-[#2c4152]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span
                className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  isSelected
                    ? 'border-[#2c4152] bg-[#2c4152] text-white'
                    : 'border-slate-400 bg-white'
                }`}
              >
                {isSelected && <Check className="h-2.5 w-2.5" />}
              </span>

              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#2c4152]">{method.label}</span>
                  <span
                    className={`rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      method.id === 'simulated_online'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {method.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{method.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-sm border border-slate-200 bg-[#f8f9fa] px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#866528]" />
        <p>
          For security, card numbers, CVV, and banking credentials are not collected. Orders placed
          with Simulated Online Payment remain marked as simulated/unpaid until a real payment gateway
          is integrated.
        </p>
      </div>
    </section>
  );
}
