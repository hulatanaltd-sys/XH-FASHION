import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Package,
  PackageCheck,
  Search,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ORDER_STATUS_STYLES } from '../lib/constants';
import { formatDateTime, formatTaka, normalizeBdPhone } from '../lib/format';
import { OrderStatus } from '../types';
import { SafeImage } from './SafeImage';

const TIMELINE_STEPS: {
  status: OrderStatus;
  en: string;
  bn: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { status: 'Pending', en: 'Order Placed', bn: 'অর্ডার গ্রহণ', icon: Clock },
  { status: 'Processing', en: 'Processing', bn: 'প্রসেসিং', icon: Package },
  { status: 'Shipped', en: 'On the Way', bn: 'ডেলিভারির পথে', icon: Truck },
  { status: 'Delivered', en: 'Delivered', bn: 'ডেলিভার্ড', icon: CheckCircle2 },
];

const BN_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function toAsciiDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => BN_DIGITS[d] || d);
}

interface OrderTrackBoxProps {
  initialQuery?: string;
  compact?: boolean;
}

export const OrderTrackBox: React.FC<OrderTrackBoxProps> = ({
  initialQuery = '',
  compact = false,
}) => {
  const { orders, language } = useStore();
  const [input, setInput] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery.trim());

  const matches = useMemo(() => {
    const raw = toAsciiDigits(submittedQuery).trim();
    if (!raw) return [];
    const normalizedPhone = normalizeBdPhone(raw);
    const digitsOnly = raw.replace(/\D/g, '');
    const lower = raw.toLowerCase();

    return orders.filter((order) => {
      if (order.orderCode.toLowerCase() === lower || order.orderCode.toLowerCase().includes(lower)) {
        return true;
      }
      const ordPhone = normalizeBdPhone(order.phone);
      if (digitsOnly.length >= 6 && (ordPhone.includes(digitsOnly) || ordPhone === normalizedPhone)) {
        return true;
      }
      return false;
    });
  }, [orders, submittedQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(input.trim());
  };

  const handleClear = () => {
    setInput('');
    setSubmittedQuery('');
  };

  return (
    <div
      className={`bg-white rounded-3xl border border-[#EFE9EC] shadow-[0_14px_34px_-22px_rgba(31,26,29,0.16)] ${
        compact ? 'p-5 sm:p-7' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1 max-w-md">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-rose-deep)' }}>
            <PackageCheck className="w-4 h-4" />
            <span>{language === 'bn' ? 'লাইভ অর্ডার ট্র্যাকিং' : 'Live Order Check'}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F1A1D]">
            {language === 'bn'
              ? 'আপনার অর্ডারের অবস্থা দেখুন'
              : 'Track Your Order Status'}
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6067]">
            {language === 'bn'
              ? 'যে মোবাইল নাম্বার দিয়ে অর্ডার করেছেন সেটি (অথবা Order ID) লিখে সার্চ করুন।'
              : 'Enter the phone number used at checkout (01XXXXXXXXX) or your Order ID.'}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full lg:max-w-lg flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8A7B82] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'bn'
                  ? 'মোবাইল নাম্বার (017...) বা Order ID'
                  : 'Phone (01XXXXXXXXX) or Order ID'
              }
              className="w-full h-12 pl-11 pr-10 rounded-full border border-[#DFD6DB] bg-[#FAFAFA] focus:bg-white text-sm text-[#1F1A1D] placeholder:text-[#8A7B82] focus:outline-none focus:border-[var(--color-rose-brand)] transition-colors"
            />
            {input && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 rounded-full text-[#8A7B82] hover:bg-[#EFE9EC] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="btn-pink btn-cta-hero h-12 px-6 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>{language === 'bn' ? 'অর্ডার চেক' : 'Check Order'}</span>
          </button>
        </form>
      </div>

      {/* Results Area */}
      {submittedQuery && (
        <div className="mt-6 pt-6 border-t border-[#F2ECEF]">
          {matches.length === 0 ? (
            <div className="rounded-2xl bg-[#FAFAFA] border border-dashed border-[#DFD6DB] p-6 text-center space-y-1.5">
              <p className="text-sm font-bold text-[#1F1A1D]">
                {language === 'bn'
                  ? `"${submittedQuery}" নাম্বারে কোনো অর্ডার পাওয়া যায়নি`
                  : `No orders found for "${submittedQuery}"`}
              </p>
              <p className="text-xs text-[#6E6067]">
                {language === 'bn'
                  ? 'অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নাম্বার অথবা Order ID দিয়ে আবার চেষ্টা করুন।'
                  : 'Please double-check your 11-digit phone number or Order ID and try again.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#6E6067]">
                <span className="font-semibold">
                  {language === 'bn'
                    ? `${matches.length}টি অর্ডার পাওয়া গেছে`
                    : `Found ${matches.length} order(s)`}
                </span>
                <button
                  type="button"
                  onClick={handleClear}
                  className="font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--color-rose-deep)' }}
                >
                  {language === 'bn' ? 'ফলাফল মুছুন' : 'Clear'}
                </button>
              </div>

              {matches.map((order) => {
                const isCancelled = order.status === 'Cancelled';
                const currentIdx = TIMELINE_STEPS.findIndex((s) => s.status === order.status);

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[#EFE9EC] bg-[#FAFAFA]/70 p-4 sm:p-5 space-y-4 animate-fade-up"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p
                          className="font-mono text-xs font-bold"
                          style={{ color: 'var(--color-rose-deep)' }}
                        >
                          {order.orderCode}
                        </p>
                        <p className="text-sm sm:text-base font-bold text-[#1F1A1D]">
                          {order.customerName} ·{' '}
                          <span className="font-medium text-[#5E5258] tabular-nums">
                            {order.phone}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#7B6D74] mt-0.5">
                          {formatDateTime(order.createdAt)} ·{' '}
                          {order.paymentMethod === 'dbbl'
                            ? 'Dutch-Bangla Bank'
                            : 'Cash on Delivery'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border ${ORDER_STATUS_STYLES[order.status]}`}
                        >
                          {order.status}
                        </span>
                        <span className="text-base font-bold text-[#1F1A1D] tabular-nums">
                          {formatTaka(order.total, language)}
                        </span>
                      </div>
                    </div>

                    {/* Visual Status Timeline */}
                    {isCancelled ? (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-center gap-2.5 text-xs font-semibold text-rose-700">
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>
                          {language === 'bn'
                            ? 'এই অর্ডারটি বাতিল করা হয়েছে। কোনো প্রশ্ন থাকলে আমাদের সাথে যোগাযোগ করুন।'
                            : 'This order was cancelled. Please contact support if you have questions.'}
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {TIMELINE_STEPS.map((step, idx) => {
                          const completed = idx <= currentIdx;
                          const isCurrent = idx === currentIdx;
                          const Icon = step.icon;
                          return (
                            <div
                              key={step.status}
                              className={`rounded-xl p-2.5 border flex items-center gap-2 transition-colors ${
                                isCurrent
                                  ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)]'
                                  : completed
                                  ? 'border-emerald-200 bg-emerald-50/70'
                                  : 'border-[#E9E2E6] bg-white opacity-60'
                              }`}
                            >
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                                  isCurrent
                                    ? 'text-white'
                                    : completed
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-[#F1ECEF] text-[#8A7B82]'
                                }`}
                                style={
                                  isCurrent
                                    ? { backgroundColor: 'var(--color-rose-deep)' }
                                    : undefined
                                }
                              >
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-[11px] font-bold text-[#1F1A1D] leading-tight">
                                {language === 'bn' ? step.bn : step.en}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Compact Items Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#ECE4E8]">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}_${idx}`}
                          className="bg-white rounded-xl border border-[#EFE9EC] p-2.5 flex items-center gap-2.5"
                        >
                          <div className="w-10 h-12 rounded-lg overflow-hidden bg-[#F8F3F5] shrink-0">
                            <SafeImage
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#1F1A1D] truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#7B6D74]">
                              {[item.size, item.color, `x${item.quantity}`]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="text-[11px] text-[#6E6067]">
                      <strong>{language === 'bn' ? 'ডেলিভারি ঠিকানা:' : 'Delivery Address:'}</strong>{' '}
                      {order.address}
                      {order.deliveryZoneLabel ? ` (${order.deliveryZoneLabel})` : ''}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
