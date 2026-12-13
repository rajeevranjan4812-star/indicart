import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseFilterParams,
  applyFilterPipeline,
  getCompatibleBrandsForCategory,
} from './productFilters.js';

const SAMPLE_ITEMS = [
  {
    id: 1,
    title: 'Dior J\'adore Eau de Parfum',
    brand: 'Dior',
    category: 'fragrances',
    price: 7999,
    discountPercentage: 11,
    rating: 4.8,
    description: 'Luxury floral fragrance',
  },
  {
    id: 2,
    title: 'iPhone 13 Pro',
    brand: 'Apple',
    category: 'smartphones',
    price: 64999,
    discountPercentage: 7,
    rating: 4.9,
    description: 'Flagship smartphone',
  },
  {
    id: 3,
    title: 'Wireless Noise-Canceling Headphones',
    brand: 'AudioPhonic',
    category: 'mobile-accessories',
    price: 2999,
    discountPercentage: 20,
    rating: 4.4,
    description: 'Studio quality audio',
  },
  {
    id: 4,
    title: 'Wooden Dining Table',
    brand: 'Furniture Co.',
    category: 'furniture',
    price: 12999,
    discountPercentage: 15,
    rating: 4.2,
    description: 'Solid oak table',
  },
];

describe('productFilters', () => {
  it('parses and sanitizes URLSearchParams including inverted prices', () => {
    const params = new URLSearchParams('search=  iphone &minPrice=5000&maxPrice=1000&rating=9&sort=invalid&page=-2');
    const parsed = parseFilterParams(params);
    assert.equal(parsed.search, 'iphone');
    assert.equal(parsed.minPrice, 1000);
    assert.equal(parsed.maxPrice, 5000);
    assert.equal(parsed.rating, null);
    assert.equal(parsed.sort, 'relevance');
    assert.equal(parsed.page, 1);
  });

  it('matches search aliases and singular/plural tokens', () => {
    const perfumeMatches = applyFilterPipeline(SAMPLE_ITEMS, { search: 'perfume' });
    assert.deepStrictEqual(perfumeMatches.map((p) => p.id), [1]);

    const earbudsMatches = applyFilterPipeline(SAMPLE_ITEMS, { search: 'earbuds' });
    assert.deepStrictEqual(earbudsMatches.map((p) => p.id), [3]);

    const pluralMatches = applyFilterPipeline(SAMPLE_ITEMS, { search: 'tables' });
    assert.deepStrictEqual(pluralMatches.map((p) => p.id), [4]);
  });

  it('filters categories including deals and books', () => {
    const deals = applyFilterPipeline(SAMPLE_ITEMS, { category: 'deals' });
    assert.deepStrictEqual(deals.map((p) => p.id), [1, 3, 4]);

    const books = applyFilterPipeline(SAMPLE_ITEMS, { category: 'books' });
    assert.equal(books.length, 0);

    const electronics = applyFilterPipeline(SAMPLE_ITEMS, { category: 'electronics' });
    assert.deepStrictEqual(electronics.map((p) => p.id), [2, 3]);
  });

  it('sorts deterministically and filters compatible brands per category', () => {
    const sorted = applyFilterPipeline(SAMPLE_ITEMS, { sort: 'price-asc' });
    assert.deepStrictEqual(sorted.map((p) => p.id), [3, 1, 4, 2]);

    const compatible = getCompatibleBrandsForCategory(
      SAMPLE_ITEMS,
      'electronics',
      ['Apple', 'Dior']
    );
    assert.deepStrictEqual(compatible, ['Apple']);
  });
});
