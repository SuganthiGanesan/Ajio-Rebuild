import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import Container from '../common/Container';

export default function EditorialInspiration({ guides, faqs }) {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  return (
    <section aria-labelledby="editorial-heading" className="py-10 sm:py-12">
      <Container>
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#866528]">
            Style Notes &amp; Shopping Guide
          </p>
          <h2 id="editorial-heading" className="mt-1 text-xl sm:text-2xl font-bold text-[#2c4152]">
            Wardrobe Inspiration
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {guides.map((guide) => (
            <article
              key={guide.title}
              className="flex flex-col justify-between rounded-md border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm"
            >
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-[#2c4152]">{guide.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{guide.excerpt}</p>
              </div>
              <Link
                to={guide.href}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#866528] hover:text-[#2c4152]"
              >
                {guide.linkLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>

        {/* Storefront FAQ Accordion */}
        <div className="mt-10 rounded-md border border-slate-200 bg-[#f8f9fa] p-5 sm:p-6">
          <h3 className="text-sm sm:text-base font-bold text-[#2c4152]">
            Frequently Asked Questions
          </h3>
          <div className="mt-4 divide-y divide-slate-200">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left text-xs sm:text-sm font-semibold text-[#2c4152] cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180 text-[#2c4152]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
