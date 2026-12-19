import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from '../common/Container';

export default function CollectionShowcase({ collections }) {
  const [imgErrors, setImgErrors] = useState({});

  return (
    <section aria-labelledby="featured-collections-heading" className="py-10 sm:py-12">
      <Container>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#866528]">
              Seasonal Campaigns
            </p>
            <h2
              id="featured-collections-heading"
              className="mt-1 text-xl sm:text-2xl font-bold text-[#2c4152]"
            >
              Featured Collections
            </h2>
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2c4152] hover:text-[#866528]"
          >
            All Collections
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {collections.map((item) => (
            <Link
              key={item.id}
              to={item.href}
              className="group relative overflow-hidden rounded-md border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                {!imgErrors[item.id] ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    onError={() => setImgErrors((prev) => ({ ...prev, [item.id]: true }))}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-200 text-sm font-bold text-[#2c4152]">
                    {item.title}
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-sm bg-[#2c4152] px-2.5 py-1 text-[10px] font-bold tracking-wider text-white">
                  {item.badge}
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <h3 className="text-base font-bold text-[#2c4152] group-hover:text-[#866528] transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.subtitle}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2c4152]">
                  Explore Edit
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
