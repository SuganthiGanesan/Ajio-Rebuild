import { SAMPLE_PRODUCTS } from '../data/products';
import {
  BANK_OFFER_SLIDES,
  EDITORIAL_GUIDES,
  FEATURED_COLLECTIONS,
  HERO_SLIDES,
  HOME_FAQS,
  SHOP_BY_CATEGORIES,
  TOP_PROMO_STRIP,
  TRENDING_BRANDS,
} from '../data/homeData';
import PromoStrip from '../components/home/PromoStrip';
import HeroCarousel from '../components/home/HeroCarousel';
import CategoryShowcase from '../components/home/CategoryShowcase';
import PromoOfferCarousel from '../components/home/PromoOfferCarousel';
import BrandGrid from '../components/home/BrandGrid';
import CollectionShowcase from '../components/home/CollectionShowcase';
import TrendingProductsCarousel from '../components/home/TrendingProductsCarousel';
import EditorialInspiration from '../components/home/EditorialInspiration';
import NewsletterSection from '../components/home/NewsletterSection';

export default function HomePage() {
  const trendingProducts = SAMPLE_PRODUCTS.filter((item) => item.isTrending);

  return (
    <div className="bg-white">
      <PromoStrip promo={TOP_PROMO_STRIP} />
      <HeroCarousel slides={HERO_SLIDES} />
      <CategoryShowcase categories={SHOP_BY_CATEGORIES} />
      <PromoOfferCarousel offers={BANK_OFFER_SLIDES} />
      <TrendingProductsCarousel products={trendingProducts} />
      <BrandGrid brands={TRENDING_BRANDS} />
      <CollectionShowcase collections={FEATURED_COLLECTIONS} />
      <EditorialInspiration guides={EDITORIAL_GUIDES} faqs={HOME_FAQS} />
      <NewsletterSection />
    </div>
  );
}
