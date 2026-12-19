import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { FOOTER_COLUMNS, PAYMENT_METHODS } from '../../data/navigation';
import Container from '../common/Container';

export default function Footer() {
  return (
    <footer className="bg-[#2c4152] text-slate-200">
      <Container className="py-10 sm:py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-white">
                {column.title}
              </h2>
              <ul className="space-y-2.5">
                {column.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.href}
                      className="text-xs text-slate-300 transition-colors hover:text-white hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Payment Methods
            </p>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((method) => (
                <span
                  key={method}
                  className="rounded border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-300">
            <ShieldCheck className="h-4 w-4 text-[#d5a249] shrink-0" />
            <span>100% Secure Shopping Shell — Reverse.Rebuilt.101</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
