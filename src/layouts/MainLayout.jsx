import { Outlet } from 'react-router-dom';
import Header from '../components/header/Header';
import Footer from '../components/footer/Footer';
import FashionAssistant from '../features/fashion-assistant/FashionAssistant';
import ImageSearch from '../features/image-search/ImageSearch';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#2c4152]">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FashionAssistant />
      <ImageSearch />
    </div>
  );
}
