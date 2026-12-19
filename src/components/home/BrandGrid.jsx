import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from '../common/Container';

export default function BrandGrid({ brands }) {
  const [imgErrors, setImgErrors] = useState({});

  return (
    <section aria-labelledby="trending-brands-heading" className="bg-[#f8f9fa] py-10 sm:py-12">
      <Container>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#866528]">
              Sponsor Spotlight
            </p>
            <h2
              id="trending-brands-heading"
              className="mt-1 text-xl sm:text-2xl font-bold text-[#2c4152]"
            >
              Trending Brands
            </h2>
          </div>
          <Link
            to="/brands"
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2c4152] hover:text-[#866528]"
          >
            All Brands
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              to={brand.href}
              className="group overflow-hidden rounded-md border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
                {!imgErrors[brand.id] ? (
                  <img
                    src={brand.image}
                    alt={`${brand.name} — ${brand.offer}`}
                    loading="lazy"
                    onError={() => setImgErrors((prev) => ({ ...prev, [brand.id]: true }))}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-200 px-3 text-center text-xs font-bold text-[#2c4152]">
                    {brand.name}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3 text-center text-white">
                  <p className="text-[11px] font-bold tracking-widest uppercase">{brand.name}</p>
                  <p className="mt-1 inline-block rounded-sm bg-white px-2 py-0.5 text-[10px] font-bold text-[#2c4152]">
                    {brand.offer}
                  </p>
                </div>
              </div>
              <div className="p-2.5 text-center">
                <p className="line-clamp-1 text-[11px] text-slate-600">{brand.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
