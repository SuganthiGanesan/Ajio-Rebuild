import { Link, Outlet } from 'react-router-dom';
import Container from '../components/common/Container';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fa] text-[#2c4152]">
      <header className="border-b border-slate-200 bg-white">
        <Container className="flex h-16 items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-[0.24em] text-[#2c4152]">
            AJIO
          </Link>
          <Link to="/" className="text-xs font-medium text-slate-600 hover:text-[#2c4152] hover:underline">
            Back to Storefront
          </Link>
        </Container>
      </header>
      <main className="flex flex-1 items-center justify-center p-4">
        <Outlet />
      </main>
    </div>
  );
}
