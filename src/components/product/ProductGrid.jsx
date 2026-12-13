import React from 'react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import ProductSkeleton from '../common/ProductSkeleton';
import ErrorMessage from '../common/ErrorMessage';
import EmptyState from '../common/EmptyState';

const SUGGESTED_SEARCHES = ['Smartphones', 'Laptops', 'Perfumes', 'Watches', 'Furniture', 'Beauty'];

const ProductGrid = ({
  products = [],
  isLoading = false,
  isError = false,
  error = null,
  onRetry,
  onClearFilters,
  onClearSearch,
  searchQuery = '',
}) => {
  if (isLoading) {
    return <ProductSkeleton count={12} />;
  }

  if (isError) {
    return (
      <ErrorMessage
        title="Unable to Load Products"
        message={error?.data?.message || 'Failed to fetch catalog data. Please try again.'}
        onRetry={onRetry}
      />
    );
  }

  if (products.length === 0) {
    return (
      <div className="space-y-4">
        <EmptyState
          title={searchQuery ? `No products found for "${searchQuery}"` : 'No products match your filters'}
          message={
            searchQuery
              ? 'We couldn\'t find any items matching your search term. Check the spelling or try one of the popular searches below.'
              : 'Try clearing some of your active filters to see more products.'
          }
          actionText={searchQuery ? 'Clear Search' : 'Clear All Filters'}
          onAction={searchQuery && onClearSearch ? onClearSearch : onClearFilters}
        />

        {searchQuery && (
          <div className="max-w-xl mx-auto text-center space-y-2 pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Popular Searches
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SUGGESTED_SEARCHES.map((term) => (
                <Link
                  key={term}
                  to={`/products?search=${encodeURIComponent(term)}`}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#84CC16] hover:bg-lime-50 text-xs font-bold text-slate-700 hover:text-[#0A0A0A] transition shadow-xs"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
