import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { updateUserProfile } from '../features/auth/authSlice';
import { selectUserOrders } from '../features/orders/ordersSlice';
import Button from '../components/common/Button';

const Profile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentUser, firebaseUser, logout } = useAuth();
  const { totalItemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { showToast } = useToast();

  const userEmail = currentUser?.email || '';
  const userOrders = useSelector((state) => selectUserOrders(state, userEmail));

  const [displayName, setDisplayName] = useState(currentUser?.name || '');
  const [nameError, setNameError] = useState('');

  const initials = (currentUser?.name || currentUser?.email || 'U')
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveName = (e) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (trimmed.length < 2) {
      setNameError('Display name must be at least 2 characters.');
      return;
    }
    setNameError('');
    dispatch(updateUserProfile({ name: trimmed }));
    showToast('Profile updated successfully!');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          {currentUser?.photoURL ? (
            <img
              src={currentUser.photoURL}
              alt={currentUser.name || 'User avatar'}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#84CC16]"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#A6E527] to-[#84CC16] text-[#0A0A0A] flex items-center justify-center font-black text-xl shadow-md shrink-0">
              {initials}
            </div>
          )}

          <div>
            <span className="inline-block px-2.5 py-0.5 bg-[#84CC16]/15 text-[#365314] border border-[#84CC16]/30 rounded-full text-[10px] font-black uppercase tracking-wider mb-1">
              {firebaseUser ? 'Google Connected' : 'Indicart Account'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {currentUser?.name || 'Indicart Shopper'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">{currentUser?.email}</p>
          </div>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={handleLogout}
          className="rounded-full font-bold border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
        >
          Sign Out
        </Button>
      </div>

      {/* Account Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/orders"
          className="glass-panel p-5 rounded-2xl hover:border-[#84CC16]/50 transition card-hover-lift space-y-1"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Placed Orders</span>
          <div className="text-2xl font-black text-slate-900">{userOrders.length}</div>
          <span className="text-xs font-bold text-[#65A30D] inline-block">View order history &rarr;</span>
        </Link>

        <Link
          to="/wishlist"
          className="glass-panel p-5 rounded-2xl hover:border-[#84CC16]/50 transition card-hover-lift space-y-1"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Saved Wishlist</span>
          <div className="text-2xl font-black text-slate-900">{wishlistCount}</div>
          <span className="text-xs font-bold text-[#65A30D] inline-block">Browse saved items &rarr;</span>
        </Link>

        <Link
          to="/cart"
          className="glass-panel p-5 rounded-2xl hover:border-[#84CC16]/50 transition card-hover-lift space-y-1"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Cart</span>
          <div className="text-2xl font-black text-slate-900">{totalItemCount}</div>
          <span className="text-xs font-bold text-[#65A30D] inline-block">Go to cart &rarr;</span>
        </Link>
      </div>

      {/* Edit Account Display Name */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          Account Settings
        </h2>

        <form onSubmit={handleSaveName} className="max-w-md space-y-4">
          <div>
            <label htmlFor="profile-display-name" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Display Name
            </label>
            <input
              id="profile-display-name"
              type="text"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (nameError) setNameError('');
              }}
              className="w-full px-4 py-2.5 text-sm bg-[#F8F7FC] border border-slate-200 rounded-xl focus:bg-white focus:border-[#84CC16] font-medium text-slate-900"
            />
            {nameError && <p className="text-[11px] font-bold text-rose-600 mt-1">{nameError}</p>}
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={currentUser?.email || ''}
              disabled
              className="w-full px-4 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-500 cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            className="btn-lime-gradient px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider text-[#0A0A0A] shadow-sm cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
