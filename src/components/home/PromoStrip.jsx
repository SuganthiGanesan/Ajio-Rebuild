import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Tag } from 'lucide-react';
import Container from '../common/Container';

export default function PromoStrip({ promo }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="New user promotional offer"
      className="bg-gradient-to-r from-[#7f0d12] via-[#a31319] to-[#7f0d12] text-white"
    >
      <Container className="flex flex-col items-center justify-between gap-2.5 py-2.5 text-center sm:flex-row sm:text-left">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <span className="inline-flex items-center gap-1 rounded-sm bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-amber-200">
            <Tag className="h-3 w-3" />
            {promo.badge}
          </span>
          <p className="text-xs sm:text-sm font-bold tracking-wide">{promo.headline}</p>
          <span className="hidden lg:inline text-[11px] text-white/80">{promo.subtext}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCopyCode}
            aria-label={`Copy coupon code ${promo.code}`}
            className="inline-flex items-center gap-1.5 rounded-sm border border-dashed border-amber-300 bg-white px-3 py-1 text-xs font-bold tracking-wider text-[#7f0d12] transition-transform hover:scale-[1.02] cursor-pointer"
          >
            <span>USE CODE: {promo.code}</span>
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
          </button>

          <Link
            to={promo.href}
            className="text-xs font-semibold underline underline-offset-4 hover:text-amber-200"
          >
            Shop Now
          </Link>
        </div>
      </Container>
    </section>
  );
}
