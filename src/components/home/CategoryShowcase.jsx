import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from '../common/Container';

export default function CategoryShowcase({ categories }) {
  const [imgErrors, setImgErrors] = useState({});

  return (
    <section aria-labelledby="shop-by-category-heading" className="py-10 sm:py-12">
      <Container>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#866528]">
              Explore Departments
            </p>
            <h2
              id="shop-by-category-heading"
              className="mt-1 text-xl sm:text-2xl font-bold text-[#2c4152]"
            >
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2c4152] hover:text-[#866528]"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={cat.href}
              className="group relative flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-100">
                {!imgErrors[cat.id] ? (
                  <img
                    src={cat.image}
                    alt={`${cat.label} fashion category`}
                    loading="lazy"
                    onError={() => setImgErrors((prev) => ({ ...prev, [cat.id]: true }))}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-200 text-sm font-bold text-[#2c4152]">
                    {cat.label}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1d2d3a]/85 via-[#1d2d3a]/15 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3.5 text-white">
                  <span className="inline-block rounded-sm bg-[#d5a249] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-[#1d2d3a]">
                    {cat.offer}
                  </span>
                  <h3 className="mt-1.5 text-sm sm:text-base font-bold tracking-wider">
                    {cat.label}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-200">{cat.subtitle}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
