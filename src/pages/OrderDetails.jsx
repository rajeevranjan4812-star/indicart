import React, { useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { selectAllOrders } from '../features/orders/ordersSlice';
import { getStorageItem, STORAGE_KEYS } from '../utils/localStorage';
import { formatCurrency } from '../utils/formatCurrency';
import Button from '../components/common/Button';
import ErrorMessage from '../components/common/ErrorMessage';
import OrderSummaryCard from '../components/orders/OrderSummaryCard';

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const reduxOrders = useSelector(selectAllOrders);

  const order = useMemo(() => {
    const foundInRedux = reduxOrders.find((o) => String(o.orderId) === String(id));
    if (foundInRedux) return foundInRedux;

    const allOrders = getStorageItem(STORAGE_KEYS.ORDERS, []);
    return allOrders.find(
      (o) =>
        String(o.orderId) === String(id) &&
        o.userEmail &&
        o.userEmail.toLowerCase() === currentUser?.email?.toLowerCase()
    );
  }, [id, reduxOrders, currentUser]);

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link to="/orders" className="text-sm font-semibold text-[#65A30D] hover:underline mb-6 inline-block">
          &larr; Back to My Orders
        </Link>
        <ErrorMessage
          title="Order Not Found"
          message={`We could not find order record "${id}" associated with your account.`}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Nav Header */}
      <div className="flex items-center justify-between">
        <Link to="/orders" className="text-sm font-semibold text-[#65A30D] hover:underline flex items-center space-x-1">
          <span>&larr;</span>
          <span>Back to Orders</span>
        </Link>
        <span className="px-3 py-1 bg-lime-100 text-[#0A0A0A] text-xs font-black rounded-full">
          {order.status || 'Processing'}
        </span>
      </div>

      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Order {order.orderId}
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Placed on {order.orderDate ? new Date(order.orderDate).toLocaleString('en-IN') : 'Recently'}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Amount</span>
            <div className="text-xl font-black text-[#0A0A0A]">{formatCurrency(order.total)}</div>
          </div>
        </div>

        <OrderSummaryCard
          order={order}
          linkItems={true}
          addressHeading="Shipping Address"
          itemsHeading="Items Included"
          totalLabel="Grand Total"
        />

        {/* Footer CTAs */}
        <div className="pt-4 flex justify-between items-center">
          <Button variant="outline" size="sm" className="rounded-full font-bold border-slate-300" onClick={() => navigate('/orders')}>
            &larr; Back to Orders
          </Button>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="btn-lime-gradient py-2 px-5 rounded-full text-xs font-black text-[#0A0A0A] shadow-md cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
