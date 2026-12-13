import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import cartReducer, {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  updateQuantity,
  setAppliedCoupon,
} from './cartSlice.js';

describe('cartSlice', () => {
  it('adds product, merges duplicate IDs, and clamps to stock limit', () => {
    let state = { items: [], appliedCoupon: null };
    const product = { id: 10, title: 'Laptop', price: 54999, stock: 3 };

    state = cartReducer(state, addToCart({ product, quantity: 2 }));
    assert.equal(state.items.length, 1);
    assert.equal(state.items[0].quantity, 2);

    state = cartReducer(state, addToCart({ product: { ...product, id: '10' }, quantity: 5 }));
    assert.equal(state.items.length, 1);
    assert.equal(state.items[0].quantity, 3);
  });

  it('rejects out-of-stock products and invalid quantities', () => {
    let state = { items: [], appliedCoupon: null };
    state = cartReducer(state, addToCart({ product: { id: 1, inStock: false, stock: 5 }, quantity: 1 }));
    state = cartReducer(state, addToCart({ product: { id: 2, stock: 0 }, quantity: 1 }));
    state = cartReducer(state, addToCart({ product: { id: 3, stock: 5 }, quantity: 0 }));
    assert.equal(state.items.length, 0);
  });

  it('enforces quantity bounds on increase, decrease, and updateQuantity', () => {
    let state = {
      items: [{ id: 1, title: 'Item', price: 100, stock: 2, quantity: 1 }],
      appliedCoupon: null,
    };

    state = cartReducer(state, decreaseQuantity(1));
    assert.equal(state.items[0].quantity, 1);

    state = cartReducer(state, increaseQuantity(1));
    state = cartReducer(state, increaseQuantity(1));
    assert.equal(state.items[0].quantity, 2);

    state = cartReducer(state, updateQuantity({ productId: 1, quantity: 10 }));
    assert.equal(state.items[0].quantity, 2);

    state = cartReducer(state, updateQuantity({ productId: 1, quantity: -3 }));
    assert.equal(state.items[0].quantity, 2);
  });

  it('clears appliedCoupon when last cart item is removed', () => {
    let state = {
      items: [{ id: 1, title: 'Item', price: 500, stock: 5, quantity: 1 }],
      appliedCoupon: null,
    };
    state = cartReducer(state, setAppliedCoupon({ code: 'SAVE10', type: 'percentage', discount: 10 }));
    assert.equal(state.appliedCoupon.code, 'SAVE10');

    state = cartReducer(state, removeFromCart(1));
    assert.equal(state.items.length, 0);
    assert.equal(state.appliedCoupon, null);
  });
});
