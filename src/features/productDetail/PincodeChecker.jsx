import { useState } from 'react';
import { MapPin, Truck } from 'lucide-react';
import Button from '../../components/common/Button';

export default function PincodeChecker() {
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCheck = (event) => {
    event.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setError('Please enter a valid 6-digit pincode.');
      setResult(null);
      return;
    }
    setError('');
    setResult({
      pincode: cleaned,
      estimate: 'Estimated delivery in 3–5 business days',
      cod: 'Cash on Delivery & Easy 15-day Returns available',
    });
  };

  return (
    <div className="rounded-md border border-slate-200 bg-[#f8f9fa] p-4">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2c4152]">
        <MapPin className="h-4 w-4 text-[#866528]" />
        <span>Delivery &amp; Serviceability</span>
      </div>

      <form onSubmit={handleCheck} className="mt-2.5 flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
          placeholder="Enter 6-digit pincode"
          aria-label="Enter delivery pincode"
          className="flex-1 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-[#2c4152] focus:border-[#2c4152] focus:outline-none"
        />
        <Button type="submit" variant="outline" size="sm">
          Check
        </Button>
      </form>

      {error && <p className="mt-1.5 text-[11px] text-red-700">{error}</p>}

      {result && (
        <div className="mt-2.5 flex items-start gap-2 text-xs text-emerald-800">
          <Truck className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">
              Delivery available to {result.pincode}: {result.estimate}
            </p>
            <p className="text-[11px] text-slate-600">{result.cod}</p>
          </div>
        </div>
      )}
    </div>
  );
}
