import React, { useMemo, useState } from 'react';
import HeroSection from '../components/home/HeroSection';
import CategoryCard from '../components/home/CategoryCard';
import PromoBanner from '../components/home/PromoBanner';
import FeatureCard from '../components/home/FeatureCard';
import SectionHeading from '../components/common/SectionHeading';
import ProductCard from '../components/product/ProductCard';
import ProductSkeleton from '../components/common/ProductSkeleton';
import ErrorMessage from '../components/common/ErrorMessage';
import Button from '../components/common/Button';

import { useGetProductsQuery } from '../features/products/productsApi';
import { CATEGORIES } from '../data/sampleProducts';

/**
 * Selects a diverse set of featured products across distinct categories
 * so the homepage showcases Electronics, Fashion, Home, Beauty & Sports.
 */
const selectDiverseFeaturedProducts = (products = [], maxCount = 8) => {
  if (!Array.isArray(products) || products.length === 0) return [];
  const seenCategories = new Set();
  const picked = [];
  const fallback = [];

  for (const product of products) {
    if (!product || !product.id) continue;
    const cat = (product.category || '').toLowerCase();
    if (cat && !seenCategories.has(cat) && picked.length < maxCount) {
      seenCategories.add(cat);
      picked.push(product);
    } else {
      fallback.push(product);
    }
  }

  for (const item of fallback) {
    if (picked.length >= maxCount) break;
    picked.push(item);
  }

  return picked;
};

const Home = () => {
  const [email, setEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState(null);

  // Load full catalog (shared cache with /products) and pick diverse featured items
  const { data, isLoading, isError, error, refetch } = useGetProductsQuery({ limit: 0, skip: 0 });
  const featuredProducts = useMemo(
    () => selectDiverseFeaturedProducts(data?.products || [], 8),
    [data?.products]
  );

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setNewsletterStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    setNewsletterStatus({ type: 'success', message: 'Thank you for subscribing to Indicart updates!' });
    setEmail('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-12 sm:space-y-16">
      
      {/* 1. HERO SECTION */}
      <HeroSection />

      {/* 2. CATEGORY SECTION */}
      <section>
        <SectionHeading
          title="Shop by Category"
          subtitle="Explore our top categories for quality electronics, fashion, home decor & more."
          actionText="View All Categories"
          actionLink="/products"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* 3. PROMOTIONAL BANNER */}
      <PromoBanner />

      {/* 4. FEATURED PRODUCTS (REAL API DATA) */}
      <section>
        <SectionHeading
          title="Featured Products"
          subtitle="Handpicked bestsellers across categories with top customer reviews and special discounts."
          actionText="Browse All Products"
          actionLink="/products"
        />

        {isLoading ? (
          <ProductSkeleton count={8} />
        ) : isError ? (
          <ErrorMessage
            title="Failed to Load Featured Products"
            message={error?.data?.message || 'Unable to fetch featured items.'}
            onRetry={refetch}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. WHY SHOP WITH US */}
      <section>
        <SectionHeading
          title="Why Shop With Indicart"
          subtitle="We are committed to giving you the best online shopping experience possible."
        />
        <FeatureCard />
      </section>

      {/* 6. NEWSLETTER SECTION */}
      <section className="bg-gradient-to-br from-[#0A0A0A] via-[#121212] to-[#1A1A1A] text-white rounded-3xl p-6 sm:p-12 text-center relative overflow-hidden border border-neutral-800 shadow-xl my-12">
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-[#84CC16]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-2xl mx-auto space-y-4 relative z-10">
          <span className="inline-block px-3.5 py-1 bg-[#84CC16]/15 text-[#A6E527] rounded-full text-xs font-black uppercase tracking-wider border border-[#84CC16]/30">
            Newsletter
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Stay in the loop
          </h2>
          <p className="text-neutral-300 text-sm sm:text-base">
            Subscribe to receive exclusive deals, weekly product drops, and special discount codes right in your inbox.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
            <input
              type="email"
              aria-label="Email address for newsletter"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setNewsletterStatus(null);
              }}
              placeholder="Enter your email address..."
              className="w-full px-4 py-3 rounded-full bg-neutral-900 border border-neutral-700 text-white placeholder-neutral-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#84CC16]"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full sm:w-auto px-6 py-3 shrink-0 rounded-full font-black uppercase tracking-wider text-xs"
            >
              Subscribe
            </Button>
          </form>

          {newsletterStatus && (
            <p className={`text-xs font-medium pt-2 ${newsletterStatus.type === 'error' ? 'text-rose-400' : 'text-[#84CC16]'}`}>
              {newsletterStatus.message}
            </p>
          )}
        </div>
      </section>

    </div>
  );
};

export default Home;
