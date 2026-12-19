import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import Container from '../common/Container';

export default function HeroCarousel({ slides }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgErrors, setImgErrors] = useState({});

  useEffect(() => {
    if (isPaused || slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const currentSlide = slides[activeIndex];

  return (
    <section
      aria-label="Promotional Banner Carousel"
      className="relative w-full overflow-hidden bg-slate-100"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative mx-auto max-w-[1440px]">
        <div
          className={`grid md:h-[430px] lg:h-[460px] grid-cols-1 md:grid-cols-12 bg-gradient-to-r ${currentSlide.accentBg}`}
        >
          {/* Visual Image Column */}
          <div className="relative h-56 sm:h-72 md:h-full md:col-span-7 overflow-hidden">
            {!imgErrors[currentSlide.id] ? (
              <img
                src={currentSlide.image}
                alt={currentSlide.title}
                onError={() => setImgErrors((prev) => ({ ...prev, [currentSlide.id]: true }))}
                className="h-full w-full object-cover object-top transition-opacity duration-500"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#2c4152]/60 text-white/70 text-sm">
                {currentSlide.eyebrow}
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/35 via-transparent to-transparent" />
          </div>

          {/* Editorial Copy & CTA Column */}
          <div className="flex flex-col justify-center px-6 py-8 sm:px-10 md:col-span-5 md:py-12 text-white">
            <span className="inline-block w-fit rounded-sm border border-white/30 bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200">
              {currentSlide.eyebrow}
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">
              {currentSlide.title}
            </h1>
            <p className="mt-2.5 max-w-md text-xs sm:text-sm leading-relaxed text-slate-200">
              {currentSlide.subtitle}
            </p>
            <p className="mt-4 text-lg sm:text-xl font-bold tracking-wider text-[#f3c677]">
              {currentSlide.offerTag}
            </p>
            <div className="mt-5">
              <Link
                to={currentSlide.href}
                className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#2c4152] transition-colors hover:bg-amber-50"
              >
                {currentSlide.ctaText}
              </Link>
            </div>
          </div>
        </div>

        {/* Prev / Next Controls */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous Slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/85 text-[#2c4152] shadow-md transition hover:bg-white cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next Slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/85 text-[#2c4152] shadow-md transition hover:bg-white cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Bottom Pagination Dots & Pause Toggle */}
        <Container className="pointer-events-none absolute bottom-3 left-0 right-0 flex items-center justify-center gap-3">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 backdrop-blur-xs">
            {slides.map((slide, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={isActive ? 'true' : 'false'}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    isActive ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                  }`}
                />
              );
            })}
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Play Carousel' : 'Pause Carousel'}
              className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-white/90 hover:text-white cursor-pointer"
            >
              {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
          </div>
        </Container>
      </div>
    </section>
  );
}
