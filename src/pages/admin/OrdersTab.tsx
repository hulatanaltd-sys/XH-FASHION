import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Phone, Search, Trash2, Users } from 'lucide-react';
import { CustomerAccount, Order, OrderStatus } from '../../types';
import { ORDER_STATUS_STYLES, ORDER_STATUSES } from '../../lib/constants';
import { formatDateTime, formatTaka, normalizeBdPhone } from '../../lib/format';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';

interface OrdersTabProps {
  orders: Order[];
  customers: CustomerAccount[];
}

export const OrdersTab: React.FC<OrdersTabProps> = ({ orders, customers }) => {
  const { updateOrderStatus, deleteOrder, showToast } = useStore();
  const [view, setView] = useState<'orders' | 'customers'>('orders');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${order.orderCode} ${order.customerName} ${order.phone} ${order.transactionId || ''} ${order.address}`.toLowerCase();
      return hay.includes(q);
    });
  }, [orders, statusFilter, searchTerm]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    await updateOrderStatus(orderId, nextStatus);
    showToast(`Order updated to ${nextStatus}.`);
  };

  const handleDeleteOrder = (order: Order) => {
    setPendingDelete(order);
  };

  const confirmDeleteOrder = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteOrder(pendingDelete.id);
      if (expandedId === pendingDelete.id) setExpandedId(null);
      showToast(`Order ${pendingDelete.orderCode} deleted.`, 'info');
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">
            {view === 'orders' ? 'Orders' : 'Customer Accounts'}
          </h2>
          <p className="mt-1 text-sm text-[#7B6D74] tabular-nums">
            {orders.length} order(s) · {customers.length} registered customer(s)
          </p>
        </div>

        <div className="inline-flex p-1 rounded-full bg-white border border-[#EFE9EC] self-start">
          <button
            type="button"
            onClick={() => setView('orders')}
            className={`h-9 px-4 rounded-full text-xs font-semibold cursor-pointer ${
              view === 'orders' ? 'bg-[#FDF2F8] text-[#DB2777]' : 'text-[#5E5258]'
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setView('customers')}
            className={`h-9 px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              view === 'customers' ? 'bg-[#FDF2F8] text-[#DB2777]' : 'text-[#5E5258]'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Customers ({customers.length})
          </button>
        </div>
      </div>

      {view === 'customers' ? (
        customers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EFE9EC] p-12 text-center text-sm text-[#7B6D74]">
            No customer accounts registered yet. Customers can sign up from &ldquo;My Orders&rdquo; (`/account`) to track order progress.
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#EFE9EC] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#7B6D74]">
                  <tr>
                    <th className="px-6 py-3.5">Customer</th>
                    <th className="px-6 py-3.5">Phone</th>
                    <th className="px-6 py-3.5">Orders</th>
                    <th className="px-6 py-3.5">Total Spent</th>
                    <th className="px-6 py-3.5">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECEF]">
                  {customers.map((c) => {
                    const custOrders = orders.filter(
                      (o) => o.customerId === c.id || normalizeBdPhone(o.phone) === normalizeBdPhone(c.phone)
                    );
                    const spent = custOrders
                      .filter((o) => o.status !== 'Cancelled')
                      .reduce((sum, o) => sum + o.total, 0);
                    return (
                      <tr key={c.id} className="hover:bg-[#FDF2F8]/35">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-[#1F1A1D]">{c.fullName}</p>
                          {c.email && <p className="text-xs text-[#7B6D74]">{c.email}</p>}
                        </td>
                        <td className="px-6 py-3.5 text-xs font-medium tabular-nums">{c.phone}</td>
                        <td className="px-6 py-3.5 font-semibold tabular-nums">{custOrders.length}</td>
                        <td className="px-6 py-3.5 font-bold tabular-nums">{formatTaka(spent)}</td>
                        <td className="px-6 py-3.5 text-xs text-[#7B6D74] whitespace-nowrap">
                          {formatDateTime(c.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative max-w-md flex-1">
              <Search className="w-4 h-4 text-[#8A7B82] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name, phone, Order ID, or TrxID..."
                className="w-full h-11 pl-11 pr-4 rounded-full bg-white border border-[#E5DCE0] text-sm focus:outline-none focus:border-[#EC4899]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', ...ORDER_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === status
                      ? 'bg-[#EC4899] text-white'
                      : 'bg-white border border-[#E5DCE0] text-[#4A4045] hover:border-[#EC4899]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EFE9EC] p-12 text-center text-sm text-[#7B6D74]">
              No orders match your filter yet. Place a test order from Checkout to watch it update live!
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const expanded = expandedId === order.id;
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl border border-[#EFE9EC] overflow-hidden"
                  >
                    <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 min-w-0">
                        <div>
                          <p className="font-mono text-xs font-bold text-[#DB2777]">
                            {order.orderCode}
                          </p>
                          <p className="text-base font-bold text-[#1F1A1D]">{order.customerName}</p>
                        </div>
                        <div className="text-xs text-[#6E6067] space-y-0.5">
                          <a
                            href={`tel:${order.phone}`}
                            className="inline-flex items-center gap-1 font-semibold text-[#1F1A1D] hover:text-[#DB2777] tabular-nums"
                          >
                            <Phone className="w-3.5 h-3.5" /> {order.phone}
                          </a>
                          <p>{formatDateTime(order.createdAt)}</p>
                        </div>
                        <div className="text-xs">
                          <p className="font-semibold text-[#1F1A1D]">
                            {order.paymentMethod === 'dbbl' ? 'Dutch-Bangla Bank' : 'Cash on Delivery'}
                          </p>
                          {order.transactionId && (
                            <p className="font-mono text-[#6E6067]">TrxID: {order.transactionId}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <p className="text-lg font-bold text-[#1F1A1D] tabular-nums mr-1">
                          {formatTaka(order.total)}
                        </p>

                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                          className={`h-9 px-3 rounded-full text-xs font-bold border focus:outline-none cursor-pointer ${ORDER_STATUS_STYLES[order.status]}`}
                          aria-label={`Change status for ${order.orderCode}`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => setExpandedId(expanded ? null : order.id)}
                          className="h-9 px-3 rounded-full border border-[#E5DCE0] text-xs font-semibold text-[#4A4045] hover:border-[#EC4899] inline-flex items-center gap-1 cursor-pointer"
                        >
                          Details
                          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order)}
                          className="p-2 rounded-full text-[#8A7B82] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          aria-label={`Delete order ${order.orderCode}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {expanded && (
                      <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#F2ECEF] bg-[#FAFAFA] grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
                        <div className="space-y-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#7B6D74]">
                            Ordered Items ({order.items.length})
                          </p>
                          {order.items.map((item, idx) => (
                            <div
                              key={`${item.productId}_${idx}`}
                              className="bg-white rounded-2xl border border-[#EFE9EC] p-3 flex items-center gap-3"
                            >
                              <div className="w-12 h-14 rounded-xl overflow-hidden bg-[#F8F3F5] shrink-0">
                                <SafeImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-[#1F1A1D] truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[#7B6D74]">
                                  {[item.size, item.color, `Qty: ${item.quantity}`].filter(Boolean).join(' · ')}
                                </p>
                              </div>
                              <p className="text-sm font-bold tabular-nums">
                                {formatTaka(item.price * item.quantity)}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="bg-white rounded-2xl border border-[#EFE9EC] p-4 space-y-3 text-sm">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#7B6D74]">
                              Delivery Address
                            </p>
                            <p className="mt-1 text-[#1F1A1D]">{order.address}</p>
                            <p className="mt-1 text-xs text-[#7B6D74]">
                              {order.deliveryZoneLabel || order.deliveryArea}
                            </p>
                          </div>
                          {order.email && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#7B6D74]">
                                Email
                              </p>
                              <p className="mt-0.5 text-[#1F1A1D] break-all">{order.email}</p>
                            </div>
                          )}
                          <div className="pt-3 border-t border-[#F2ECEF] space-y-1.5 text-xs tabular-nums">
                            <div className="flex justify-between">
                              <span className="text-[#7B6D74]">Subtotal</span>
                              <span className="font-semibold">{formatTaka(order.subtotal)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#7B6D74]">Delivery Charge</span>
                              <span className="font-semibold">{formatTaka(order.deliveryCharge)}</span>
                            </div>
                            <div className="flex justify-between text-sm font-bold text-[#1F1A1D] pt-1">
                              <span>Total</span>
                              <span className="text-[#DB2777]">{formatTaka(order.total)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title="Delete Order?"
        description={
          pendingDelete
            ? `Are you sure you want to delete order ${pendingDelete.orderCode} for "${pendingDelete.customerName}"?`
            : ''
        }
        confirmLabel="Delete Order"
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDeleteOrder}
      />
    </div>
  );
};
