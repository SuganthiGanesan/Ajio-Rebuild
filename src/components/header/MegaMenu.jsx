import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from '../common/Container';

export default function MegaMenu({ category, onClose }) {
  if (!category) return null;

  return (
    <div
      id={`mega-menu-${category.id}`}
      role="region"
      aria-label={`${category.label} subcategories`}
      className="hidden lg:block absolute left-0 right-0 top-full z-40 border-t border-slate-200 bg-white shadow-xl"
    >
      <Container className="py-6">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-9 grid grid-cols-4 gap-6">
            {category.columns.map((column) => (
              <div key={column.heading}>
                <h3 className="mb-3 border-b border-slate-100 pb-1.5 text-xs font-bold uppercase tracking-wider text-[#2c4152]">
                  {column.heading}
                </h3>
                <ul className="space-y-2">
                  {column.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        to={item.href}
                        onClick={onClose}
                        className="block text-xs text-slate-600 transition-colors hover:font-medium hover:text-[#866528]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="col-span-3 flex flex-col justify-between rounded-md border border-slate-200 bg-[#f8f9fa] p-5">
            <div>
              <span className="inline-block rounded-sm bg-[#2c4152] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white">
                {category.label}
              </span>
              <h4 className="mt-3 text-base font-semibold text-[#2c4152]">
                {category.highlight.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {category.highlight.subtitle}
              </p>
            </div>

            <Link
              to={category.highlight.href}
              onClick={onClose}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#866528] hover:text-[#2c4152]"
            >
              {category.highlight.ctaText}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
