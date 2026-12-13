import React from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatCurrency';
import { calculateItemTotal } from '../../utils/cartCalculations';
import ProductImage from '../common/ProductImage';

/**
 * Shared Order Summary & Breakdown Card used across OrderConfirmation and OrderDetails.
 */
const OrderSummaryCard = ({
  order,
  linkItems = false,
  addressHeading = 'Shipping Address',
  itemsHeading = 'Ordered Items',
  totalLabel = 'Grand Total',
}) => {
  if (!order) return null;

  return (
    <>
      {/* Shipping & Payment Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="p-4 bg-[#F8F7FC] rounded-2xl border border-slate-200/80 space-y-1">
          <h4 className="font-bold text-slate-900 uppercase tracking-wider mb-2">{addressHeading}</h4>
          <p className="font-bold text-slate-900">{order.userName}</p>
          <p className="text-slate-600">{order.address?.address}</p>
          <p className="text-slate-600">
            {order.address?.city}, {order.address?.state} - {order.address?.postalCode}
          </p>
          <p className="text-slate-600">Phone: {order.address?.phone}</p>
        </div>

        <div className="p-4 bg-[#F8F7FC] rounded-2xl border border-slate-200/80 space-y-3">
          <div>
            <h4 className="font-bold text-slate-900 uppercase tracking-wider">Delivery Method</h4>
            <p className="text-slate-700 font-semibold mt-1">{order.deliveryMethod}</p>
          </div>
          <div className="border-t border-slate-200 pt-2">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider">Payment Method</h4>
            <p className="text-slate-700 font-semibold mt-1">{order.paymentMethod}</p>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="border border-slate-200/80 rounded-2xl overflow-hidden divide-y divide-slate-100 bg-[#F8F7FC]">
        <div className="bg-slate-100/70 px-4 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
          {itemsHeading} ({order.items?.length || 0})
        </div>
        {order.items?.map((item, idx) => {
          const thumbNode = (
            <div className="w-12 h-12 rounded border border-slate-200 bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden">
              <ProductImage
                src={item.thumbnail}
                alt={item.title}
                fallbackIconSize="w-5 h-5"
                className="max-h-full max-w-full object-contain"
                loading="lazy"
              />
            </div>
          );

          return (
            <div key={item.id ?? idx} className="p-4 flex items-center justify-between text-xs gap-3">
              <div className="flex items-center space-x-3 min-w-0">
                {linkItems && item.id ? (
                  <Link to={`/products/${item.id}`} className="shrink-0">
                    {thumbNode}
                  </Link>
                ) : (
                  thumbNode
                )}
                <div className="min-w-0">
                  {linkItems && item.id ? (
                    <Link to={`/products/${item.id}`} className="font-bold text-slate-900 hover:text-[#65A30D] transition block truncate">
                      {item.title}
                    </Link>
                  ) : (
                    <p className="font-bold text-slate-900 truncate">{item.title}</p>
                  )}
                  <p className="text-slate-500">{formatCurrency(item.price)} &times; {item.quantity}</p>
                </div>
              </div>
              <span className="font-bold text-slate-900 shrink-0">{formatCurrency(calculateItemTotal(item))}</span>
            </div>
          );
        })}
      </div>

      {/* Financial Breakdown */}
      <div className="bg-[#F8F7FC] p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span className="font-bold text-slate-900">{formatCurrency(order.subtotal)}</span>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-emerald-700 font-bold">
            <span>Coupon Discount ({order.coupon})</span>
            <span>-{formatCurrency(order.discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-slate-600">
          <span>Estimated Tax (18% GST)</span>
          <span className="font-bold text-slate-900">{formatCurrency(order.tax)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Shipping</span>
          <span className="font-bold text-slate-900">
            {order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}
          </span>
        </div>
        <div className="border-t border-slate-200/80 pt-2 flex justify-between font-black text-sm text-slate-900">
          <span>{totalLabel}</span>
          <span className="text-[#0A0A0A]">{formatCurrency(order.total)}</span>
        </div>
      </div>
    </>
  );
};

export default OrderSummaryCard;
