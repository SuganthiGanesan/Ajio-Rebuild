import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import Container from '../common/Container';

export default function PromoOfferCarousel({ offers }) {
  const [index, setIndex] = useState(0);
  const current = offers[index];

  const prevOffer = () => setIndex((prev) => (prev - 1 + offers.length) % offers.length);
  const nextOffer = () => setIndex((prev) => (prev + 1) % offers.length);

  return (
    <section aria-label="Promotional Offers" className="pb-6">
      <Container>
        <div
          className={`relative flex flex-col sm:flex-row items-center justify-between gap-4 rounded-md border px-10 py-4 transition-colors ${current.bgClass}`}
        >
          <button
            type="button"
            onClick={prevOffer}
            aria-label="Previous offer"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs hover:bg-slate-100 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <span className="inline-flex items-center gap-1 rounded-sm bg-[#2c4152] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
              <Sparkles className="h-3 w-3 text-[#d5a249]" />
              {current.tag}
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#2c4152]">{current.title}</p>
              <p className="text-[11px] text-slate-600">{current.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1.5">
              {offers.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`View offer ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === index ? 'w-5 bg-[#2c4152]' : 'w-1.5 bg-slate-300'
                  }`}
                />
              ))}
            </div>
            <Link
              to={current.href}
              className="rounded-sm border border-[#2c4152] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2c4152] transition-colors hover:bg-[#2c4152] hover:text-white"
            >
              {current.cta}
            </Link>
          </div>

          <button
            type="button"
            onClick={nextOffer}
            aria-label="Next offer"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs hover:bg-slate-100 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </Container>
    </section>
  );
}
