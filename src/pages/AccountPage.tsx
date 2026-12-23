import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  LogOut,
  Package,
  ShoppingBag,
  Truck,
  User,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ORDER_STATUS_STYLES } from '../lib/constants';
import { formatDateTime, formatTaka, isValidBdPhone, isValidEmail, normalizeBdPhone } from '../lib/format';
import { OrderStatus } from '../types';
import { SafeImage } from '../components/SafeImage';

const TIMELINE_STEPS: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export const AccountPage: React.FC = () => {
  const {
    currentCustomer,
    orders,
    registerCustomer,
    loginCustomer,
    logoutCustomer,
    showToast,
    language,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const myOrders = useMemo(() => {
    if (!currentCustomer) return [];
    return orders.filter(
      (o) =>
        o.customerId === currentCustomer.id ||
        normalizeBdPhone(o.phone) === normalizeBdPhone(currentCustomer.phone)
    );
  }, [orders, currentCustomer]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanPhone = normalizeBdPhone(phone);
    if (!isValidBdPhone(cleanPhone)) {
      setError(
        language === 'bn'
          ? 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)।'
          : 'Please enter a valid Bangladeshi phone number (01XXXXXXXXX).'
      );
      return;
    }
    if (password.length < 4) {
      setError(
        language === 'bn'
          ? 'কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড দিন।'
          : 'Password must be at least 4 characters.'
      );
      return;
    }

    setBusy(true);
    try {
      if (mode === 'register') {
        if (fullName.trim().length < 2) {
          setError(language === 'bn' ? 'আপনার পূর্ণ নাম লিখুন।' : 'Please enter your full name.');
          return;
        }
        if (email.trim() && !isValidEmail(email)) {
          setError(language === 'bn' ? 'সঠিক ইমেইল ঠিকানা দিন।' : 'Please enter a valid email.');
          return;
        }
        const res = await registerCustomer({
          fullName,
          phone: cleanPhone,
          password,
          email,
          address,
        });
        if (!res.ok) setError(res.error || 'Registration failed.');
        else showToast(language === 'bn' ? 'অ্যাকাউন্ট তৈরি হয়েছে!' : 'Account created successfully!');
      } else {
        const res = await loginCustomer(cleanPhone, password);
        if (!res.ok) setError(res.error || 'Login failed.');
        else showToast(language === 'bn' ? 'স্বাগতম!' : 'Welcome back!');
      }
    } finally {
      setBusy(false);
    }
  };

  if (!currentCustomer) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white rounded-3xl border border-[#EFE9EC] p-7 sm:p-10 shadow-sm">
          <div className="text-center mb-7">
            <div
              className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-4"
              style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-deep)' }}
            >
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">
              {language === 'bn' ? 'আমার অ্যাকাউন্ট ও অর্ডার' : 'My Account & Orders'}
            </h1>
            <p className="mt-2 text-sm text-[#6E6067]">
              {language === 'bn'
                ? 'আপনার অর্ডার প্রসেসিংয়ে আছে, শিপড হয়েছে নাকি ক্যানসেল হয়েছে তা জানতে লগইন বা অ্যাকাউন্ট তৈরি করুন।'
                : 'Sign in or create an account to track whether your orders are Pending, Processing, Shipped, Delivered, or Cancelled.'}
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-full bg-[#F5F2F4] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`h-10 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#1F1A1D] shadow-sm' : 'text-[#6E6067]'
              }`}
            >
              {language === 'bn' ? 'লগইন' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`h-10 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#1F1A1D] shadow-sm' : 'text-[#6E6067]'
              }`}
            >
              {language === 'bn' ? 'অ্যাকাউন্ট খুলুন' : 'Create Account'}
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                  {language === 'bn' ? 'পূর্ণ নাম' : 'Full Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ayesha Rahman"
                  className="w-full h-11 px-4 rounded-2xl border border-[#E5DCE0] bg-[#FAFAFA] focus:bg-white text-sm focus:outline-none focus:border-[var(--color-rose-brand)]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                {language === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'} *
              </label>
              <input
                type="tel"
                inputMode="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full h-11 px-4 rounded-2xl border border-[#E5DCE0] bg-[#FAFAFA] focus:bg-white text-sm tabular-nums focus:outline-none focus:border-[var(--color-rose-brand)]"
              />
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                    {language === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (Optional)'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-4 rounded-2xl border border-[#E5DCE0] bg-[#FAFAFA] focus:bg-white text-sm focus:outline-none focus:border-[var(--color-rose-brand)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                    {language === 'bn' ? 'ডিফল্ট ঠিকানা (ঐচ্ছিক)' : 'Default Delivery Address (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, Road, Area, District"
                    className="w-full h-11 px-4 rounded-2xl border border-[#E5DCE0] bg-[#FAFAFA] focus:bg-white text-sm focus:outline-none focus:border-[var(--color-rose-brand)]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                {language === 'bn' ? 'পাসওয়ার্ড' : 'Password'} *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 4 characters"
                className="w-full h-11 px-4 rounded-2xl border border-[#E5DCE0] bg-[#FAFAFA] focus:bg-white text-sm focus:outline-none focus:border-[var(--color-rose-brand)]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-pink w-full h-12 rounded-full text-sm font-semibold cursor-pointer"
            >
              {busy
                ? 'Please wait...'
                : mode === 'register'
                ? language === 'bn'
                  ? 'অ্যাকাউন্ট তৈরি করুন'
                  : 'Create Account'
                : language === 'bn'
                ? 'লগইন করুন'
                : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Customer Profile Header */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold shrink-0"
            style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-deep)' }}
          >
            {currentCustomer.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-[#1F1A1D]">
              {currentCustomer.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-[#6E6067] tabular-nums">
              {currentCustomer.phone}
              {currentCustomer.email ? ` · ${currentCustomer.email}` : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logoutCustomer();
            showToast(language === 'bn' ? 'লগআউট হয়েছে।' : 'Signed out.', 'info');
          }}
          className="h-10 px-5 rounded-full border border-[#E5DCE0] hover:border-rose-300 hover:text-rose-600 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          {language === 'bn' ? 'লগআউট' : 'Sign Out'}
        </button>
      </div>

      {/* Live Order History & Status Timeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-bold text-[#1F1A1D]">
            {language === 'bn' ? 'আমার অর্ডারসমূহ' : 'My Orders'} ({myOrders.length})
          </h2>
          <Link
            to="/shop"
            className="text-sm font-semibold hover:underline"
            style={{ color: 'var(--color-rose-deep)' }}
          >
            {language === 'bn' ? 'আরও কেনাকাটা করুন' : 'Continue Shopping'}
          </Link>
        </div>

        {myOrders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EFE9EC] p-12 text-center">
            <ShoppingBag className="w-10 h-10 mx-auto text-[#C8BAC1] mb-3" />
            <p className="text-base font-bold text-[#1F1A1D]">
              {language === 'bn' ? 'এখনো কোনো অর্ডার নেই' : 'No orders yet'}
            </p>
            <p className="mt-1 text-sm text-[#7B6D74]">
              {language === 'bn'
                ? 'অর্ডার করার পর এখানে লাইভ স্ট্যাটাস দেখা যাবে।'
                : 'Once you place an order, you can track its status live right here.'}
            </p>
            <Link
              to="/shop"
              className="mt-5 btn-pink h-11 px-6 rounded-full text-sm font-semibold inline-flex items-center"
            >
              {language === 'bn' ? 'শপিং শুরু করুন' : 'Start Shopping'}
            </Link>
          </div>
        ) : (
          myOrders.map((order) => {
            const isCancelled = order.status === 'Cancelled';
            const stepIndex = TIMELINE_STEPS.indexOf(order.status);
            return (
              <article
                key={order.id}
                className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-7 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#F2ECEF]">
                  <div>
                    <p className="font-mono text-xs font-bold" style={{ color: 'var(--color-rose-deep)' }}>
                      {order.orderCode}
                    </p>
                    <p className="text-xs text-[#7B6D74] mt-0.5">
                      {formatDateTime(order.createdAt)} ·{' '}
                      {order.paymentMethod === 'dbbl' ? 'Dutch-Bangla Bank' : 'Cash on Delivery'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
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

                {/* Live Status Stepper */}
                {isCancelled ? (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-sm font-semibold text-rose-800">
                    <XCircle className="w-5 h-5 shrink-0" />
                    <span>
                      {language === 'bn'
                        ? 'এই অর্ডারটি বাতিল (Cancelled) করা হয়েছে।'
                        : 'This order has been cancelled.'}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const done = idx <= stepIndex;
                      const StepIcon =
                        step === 'Pending'
                          ? Clock
                          : step === 'Processing'
                          ? Package
                          : step === 'Shipped'
                          ? Truck
                          : CheckCircle2;
                      return (
                        <div key={step} className="flex flex-col items-center text-center gap-1.5">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                              done
                                ? 'text-white'
                                : 'bg-[#F3EFF1] text-[#A29299]'
                            }`}
                            style={done ? { backgroundColor: 'var(--color-rose-deep)' } : undefined}
                          >
                            <StepIcon className="w-4 h-4" />
                          </div>
                          <span
                            className={`text-[11px] font-semibold ${
                              done ? 'text-[#1F1A1D]' : 'text-[#9E8F96]'
                            }`}
                          >
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.productId}_${idx}`}
                      className="flex items-center gap-3 bg-[#FAFAFA] rounded-2xl p-2.5"
                    >
                      <div className="w-12 h-14 rounded-xl overflow-hidden bg-white shrink-0">
                        <SafeImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#1F1A1D] truncate">{item.name}</p>
                        <p className="text-[11px] text-[#7B6D74]">
                          {[item.size, item.color, `×${item.quantity}`].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <p className="text-xs font-bold tabular-nums">
                        {formatTaka(item.price * item.quantity, language)}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
