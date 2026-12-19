import { AlertTriangle } from 'lucide-react';
import { isSupabaseConfigured } from '../../services/supabaseClient';

export default function SupabaseNotice() {
  if (isSupabaseConfigured) return null;

  return (
    <div
      role="alert"
      className="mb-5 rounded-sm border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div className="space-y-1">
          <p className="font-bold">Supabase Environment Not Configured</p>
          <p className="text-amber-900">
            Authentication and cloud sync require real project credentials. Add{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
              VITE_SUPABASE_URL
            </code>{' '}
            and{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            to <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">.env.local</code> and
            run <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">supabase/schema.sql</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
