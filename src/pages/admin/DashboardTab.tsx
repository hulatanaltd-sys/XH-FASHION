import React from 'react';
import { Banknote, Clock, Package, ShoppingCart, ArrowRight } from 'lucide-react';
import { Order, Product } from '../../types';
import { formatDateTime, formatTaka } from '../../lib/format';
import { ORDER_STATUS_STYLES } from '../../lib/constants';

interface DashboardTabProps {
  orders: Order[];
  products: Product[];
  onNavigateTab: (tab: 'products' | 'orders' | 'categories' | 'settings') => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  orders,
  products,
  onNavigateTab,
}) => {
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const stats = [
    { label: 'Total Orders', value: String(orders.length), icon: ShoppingCart },
    { label: 'Pending Orders', value: String(pendingOrders), icon: Clock },
    { label: 'Total Revenue', value: formatTaka(totalRevenue), icon: Banknote },
    { label: 'Total Products', value: String(products.length), icon: Package },
  ];

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">Dashboard</h1>
          <p className="mt-1 text-sm text-[#7B6D74]">
            Live overview of your XH Fashion store performance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('products')}
          className="btn-pink h-10 px-5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          Manage Products <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-[#EFE9EC] p-5 flex flex-col gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FDF2F8] text-[#DB2777] flex items-center justify-center">
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#7B6D74]">{stat.label}</p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold text-[#1F1A1D] tabular-nums">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#F2ECEF] flex items-center justify-between">
          <h2 className="font-sans text-base font-bold text-[#1F1A1D]">Recent Orders</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="text-xs font-semibold text-[#DB2777] hover:text-[#9D174D] cursor-pointer"
          >
            View All Orders
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#7B6D74]">
            No orders received yet. New customer orders will appear here in real time.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#7B6D74]">
                <tr>
                  <th className="px-6 py-3">Order ID</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Payment</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECEF]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FDF2F8]/40 transition-colors">
                    <td className="px-6 py-3.5 font-mono text-xs font-bold text-[#1F1A1D] whitespace-nowrap">
                      {order.orderCode}
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-[#1F1A1D]">{order.customerName}</p>
                      <p className="text-xs text-[#7B6D74] tabular-nums">{order.phone}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs font-medium text-[#4A4045] whitespace-nowrap">
                      {order.paymentMethod === 'dbbl' ? 'DBBL' : 'COD'}
                    </td>
                    <td className="px-6 py-3.5 font-bold text-[#1F1A1D] tabular-nums whitespace-nowrap">
                      {formatTaka(order.total)}
                    </td>
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${ORDER_STATUS_STYLES[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#7B6D74] whitespace-nowrap">
                      {formatDateTime(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
