import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import Container from '../common/Container';
import Button from '../common/Button';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setErrorMsg('');
    setStatus('subscribed');
    setEmail('');
  };

  return (
    <section aria-labelledby="newsletter-heading" className="border-t border-slate-200 bg-[#fffcf5] py-10">
      <Container>
        <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div className="flex items-start gap-3">
            <span className="hidden sm:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2c4152] text-white">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <h2 id="newsletter-heading" className="text-base sm:text-lg font-bold text-[#2c4152]">
                Stay Ahead of New Drops &amp; Flash Deals
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Get early access alerts for seasonal campaigns, style edits, and member offers.
              </p>
            </div>
          </div>

          <div className="w-full md:w-auto md:min-w-[340px]">
            {status === 'subscribed' ? (
              <div className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Subscribed for local storefront preview alerts.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for promotional updates"
                  className="flex-1 rounded-sm border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-[#2c4152] placeholder:text-slate-400 focus:border-[#2c4152] focus:outline-none"
                />
                <Button type="submit" variant="primary" size="md">
                  Subscribe
                </Button>
              </form>
            )}
            {errorMsg && <p className="mt-1.5 text-left text-[11px] text-red-700">{errorMsg}</p>}
          </div>
        </div>
      </Container>
    </section>
  );
}
