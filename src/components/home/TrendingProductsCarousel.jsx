import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Container from '../common/Container';
import ProductCard from '../product/ProductCard';

export default function TrendingProductsCarousel({ products }) {
  const trackRef = useRef(null);

  const scrollTrack = (direction) => {
    if (!trackRef.current) return;
    const distance = Math.max(280, trackRef.current.clientWidth * 0.75);
    trackRef.current.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section aria-labelledby="trending-products-heading" className="bg-[#f8f9fa] py-10 sm:py-12">
      <Container>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#866528]">
              Most Popular Right Now
            </p>
            <h2
              id="trending-products-heading"
              className="mt-1 text-xl sm:text-2xl font-bold text-[#2c4152]"
            >
              Trending Styles
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack('prev')}
              aria-label="Scroll trending products left"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-[#2c4152] hover:bg-slate-100 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('next')}
              aria-label="Scroll trending products right"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-[#2c4152] hover:bg-slate-100 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <Link
              to="/products"
              className="ml-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2c4152] hover:text-[#866528]"
            >
              Shop All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 scroll-smooth"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[47%] shrink-0 snap-start sm:w-[31%] md:w-[23.5%] lg:w-[19%]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
