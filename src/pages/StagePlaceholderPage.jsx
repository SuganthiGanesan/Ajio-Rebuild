import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import Container from '../components/common/Container';
import Button from '../components/common/Button';

export default function StagePlaceholderPage({ title, stageHint }) {
  const location = useLocation();
  const params = useParams();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');

  return (
    <Container className="py-14 sm:py-20">
      <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-[#f8f9fa] p-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#866528]">
          Stage 2 Route Shell
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#2c4152]">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{stageHint}</p>

        <div className="mt-5 rounded-md border border-slate-200 bg-white px-4 py-3 text-left text-xs text-slate-600 space-y-1">
          <div>
            <span className="font-semibold text-[#2c4152]">Path:</span> {location.pathname}
          </div>
          {Object.keys(params).length > 0 && (
            <div>
              <span className="font-semibold text-[#2c4152]">Params:</span>{' '}
              {JSON.stringify(params)}
            </div>
          )}
          {query && (
            <div>
              <span className="font-semibold text-[#2c4152]">Search Query:</span> {query}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button variant="primary" size="sm">
              Go Home
            </Button>
          </Link>
          <Link to="/products">
            <Button variant="outline" size="sm">
              View Products Route
            </Button>
          </Link>
        </div>
      </div>
    </Container>
  );
}
