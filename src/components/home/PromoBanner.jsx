import React from 'react';
import { Link } from 'react-router-dom';

const PromoBanner = () => {
  return (
    <section className="my-12 relative overflow-hidden bg-[#0A0A0A] rounded-3xl p-6 sm:p-10 lg:p-12 text-white shadow-2xl border border-neutral-800">
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#84CC16]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-xl text-center md:text-left space-y-3">
          <span className="inline-block px-3.5 py-1 bg-[#84CC16] text-[#0A0A0A] rounded-full text-xs font-black uppercase tracking-wider shadow-sm">
            ⚡ Limited Time Offer
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
            FESTIVE SAVINGS — UP TO <span className="text-[#84CC16]">40% OFF</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base font-medium">
            Unlock free shipping on orders over ₹499 plus instant coupon savings across electronics, fashion, and home essentials.
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1 text-[11px] font-bold">
            <span className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-200">
              Use <span className="text-[#84CC16] font-black">SAVE10</span> (10% Off)
            </span>
            <span className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-200">
              Use <span className="text-[#84CC16] font-black">WELCOME</span> (15% Off)
            </span>
            <span className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-200">
              Use <span className="text-[#84CC16] font-black">FLAT50</span> (₹50 Off ₹299+)
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
          <Link
            to="/products?category=deals"
            className="btn-lime-gradient px-8 py-3.5 rounded-full font-black text-sm uppercase tracking-wider text-[#0A0A0A] hover:scale-105 transition-all shadow-lg shadow-[#84CC16]/30 inline-flex items-center justify-center"
          >
            EXPLORE ALL DEALS
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
