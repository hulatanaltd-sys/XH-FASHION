import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ShoppingBag,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import {
  formatTaka,
  generateOrderCode,
  isValidBdPhone,
  isValidEmail,
  normalizeBdPhone,
} from '../lib/format';
import { PaymentMethod } from '../types';
import { SafeImage } from '../components/SafeImage';

interface ConfirmationData {
  orderCode: string;
  total: number;
  paymentMethod: PaymentMethod;
  customerName: string;
  phone: string;
  deliveryZoneLabel: string;
}

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    clearCart,
    settings,
    showToast,
    language,
    placeOrder,
    currentCustomer,
  } = useStore();

  const zones = useMemo(
    () =>
      settings.deliveryZones && settings.deliveryZones.length > 0
        ? settings.deliveryZones
        : [
            { id: 'dhaka', label: 'Inside Dhaka (ঢাকার ভেতরে)', charge: 90, eta: '1–2 days' },
            { id: 'outside', label: 'Outside Dhaka (ঢাকার বাইরে)', charge: 140, eta: '2–4 days' },
          ],
    [settings.deliveryZones]
  );

  const [fullName, setFullName] = useState(currentCustomer?.fullName || '');
  const [phone, setPhone] = useState(currentCustomer?.phone || '');
  const [address, setAddress] = useState(currentCustomer?.address || '');
  const [email, setEmail] = useState(currentCustomer?.email || '');
  const [note, setNote] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState<string>(zones[0]?.id || 'dhaka');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [transactionId, setTransactionId] = useState('');

  useEffect(() => {
    if (currentCustomer) {
      if (!fullName) setFullName(currentCustomer.fullName);
      if (!phone) setPhone(currentCustomer.phone);
      if (!email && currentCustomer.email) setEmail(currentCustomer.email);
      if (!address && currentCustomer.address) setAddress(currentCustomer.address);
    }
  }, [currentCustomer?.id]);

  const activeZone = zones.find((z) => z.id === selectedZoneId) || zones[0];

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(null);

  const qualifiesFreeDelivery =
    settings.freeDeliveryThreshold > 0 && cartSubtotal >= settings.freeDeliveryThreshold;

  const deliveryCharge = qualifiesFreeDelivery ? 0 : activeZone?.charge ?? 90;
  const grandTotal = cartSubtotal + deliveryCharge;

  const dbblNumber = settings.dbblAccountNumber || '1477348995633';

  const handleCopyDbbl = async () => {
    try {
      await navigator.clipboard.writeText(dbblNumber);
      setCopied(true);
      showToast(t(language, 'copiedAccount'));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed. Please select and copy manually.', 'error');
    }
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = t(language, 'reqName');
    }
    const cleanPhone = normalizeBdPhone(phone);
    if (!isValidBdPhone(cleanPhone)) {
      next.phone = t(language, 'reqPhone');
    }
    if (!address.trim() || address.trim().length < 6) {
      next.address = t(language, 'reqAddress');
    }
    if (email.trim() && !isValidEmail(email)) {
      next.email = t(language, 'invalidEmail');
    }
    if (paymentMethod === 'dbbl') {
      if (!transactionId.trim() || transactionId.trim().length < 4) {
        next.transactionId = t(language, 'reqTrxId');
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (cart.length === 0) return;
    if (!validate()) return;

    setSubmitting(true);
    try {
      const orderCode = generateOrderCode();
      const cleanPhone = normalizeBdPhone(phone);
      await placeOrder({
        orderCode,
        customerId: currentCustomer?.id,
        customerName: fullName.trim().slice(0, 120),
        phone: cleanPhone,
        address: address.trim().slice(0, 400),
        email: email.trim().slice(0, 160),
        note: note.trim().slice(0, 300),
        deliveryArea: activeZone.id,
        deliveryZoneLabel: activeZone.label,
        deliveryEta: activeZone.eta,
        paymentMethod,
        transactionId: paymentMethod === 'dbbl' ? transactionId.trim().slice(0, 100) : '',
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        subtotal: cartSubtotal,
        deliveryCharge,
        total: grandTotal,
        status: 'Pending',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      setConfirmation({
        orderCode,
        total: grandTotal,
        paymentMethod,
        customerName: fullName.trim(),
        phone: cleanPhone,
        deliveryZoneLabel: activeZone.label,
      });
      clearCart();
    } catch {
      setSubmitError('Unable to save your order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0 && !confirmation) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div
          className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-brand)' }}
        >
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="font-display text-4xl font-bold text-[#1F1A1D]">
          {t(language, 'emptyBag')}
        </h1>
        <p className="mt-2 text-sm text-[#7B6D74]">{t(language, 'emptyBagSub')}</p>
        <Link
          to="/shop"
          className="mt-6 btn-pink h-12 px-7 rounded-full text-sm font-semibold inline-flex items-center gap-2"
        >
          {t(language, 'shopNow')} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F1A1D]">
          {t(language, 'checkout')}
        </h1>
        {!currentCustomer && (
          <Link
            to="/account"
            className="text-xs font-semibold inline-flex items-center gap-1.5 hover:underline"
            style={{ color: 'var(--color-rose-deep)' }}
          >
            <User className="w-3.5 h-3.5" />
            {language === 'bn'
              ? 'অর্ডার ট্র্যাক করতে লগইন/অ্যাকাউন্ট খুলুন'
              : 'Sign in / Create account to track your order'}
          </Link>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 items-start"
      >
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#EFE9EC] p-6 sm:p-8 space-y-5">
            <h2 className="font-sans text-lg font-bold text-[#1F1A1D]">
              {t(language, 'deliveryDetails')}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-[#1F1A1D] mb-1.5">
                  {t(language, 'fullName')} <span style={{ color: 'var(--color-rose-deep)' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                  }}
                  placeholder={t(language, 'fullNamePlaceholder')}
                  className={`w-full h-12 px-4 rounded-2xl border bg-[#FAFAFA] focus:bg-white text-sm focus:outline-none transition-colors ${
                    errors.fullName
                      ? 'border-rose-500'
                      : 'border-[#E5DCE0] focus:border-[var(--color-rose-brand)]'
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1F1A1D] mb-1.5">
                  {t(language, 'phoneNumber')} <span style={{ color: 'var(--color-rose-deep)' }}>*</span>
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                  }}
                  placeholder={t(language, 'phonePlaceholder')}
                  className={`w-full h-12 px-4 rounded-2xl border bg-[#FAFAFA] focus:bg-white text-sm tabular-nums focus:outline-none transition-colors ${
                    errors.phone
                      ? 'border-rose-500'
                      : 'border-[#E5DCE0] focus:border-[var(--color-rose-brand)]'
                  }`}
                />
                <p className="mt-1 text-[11px] text-[#8A7B82]">{t(language, 'phoneHint')}</p>
                {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1F1A1D] mb-1.5">
                {t(language, 'deliveryAddress')} <span style={{ color: 'var(--color-rose-deep)' }}>*</span>
              </label>
              <textarea
                rows={3}
                required
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address) setErrors((p) => ({ ...p, address: '' }));
                }}
                placeholder={t(language, 'addressPlaceholder')}
                className={`w-full p-4 rounded-2xl border bg-[#FAFAFA] focus:bg-white text-sm focus:outline-none transition-colors resize-none ${
                  errors.address
                    ? 'border-rose-500'
                    : 'border-[#E5DCE0] focus:border-[var(--color-rose-brand)]'
                }`}
              />
              {errors.address && (
                <p className="mt-1.5 text-xs text-rose-600">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-[#1F1A1D] mb-1.5">
                  {t(language, 'emailOptional')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder={t(language, 'emailPlaceholder')}
                  className={`w-full h-12 px-4 rounded-2xl border bg-[#FAFAFA] focus:bg-white text-sm focus:outline-none transition-colors ${
                    errors.email
                      ? 'border-rose-500'
                      : 'border-[#E5DCE0] focus:border-[var(--color-rose-brand)]'
                  }`}
                />
                {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1F1A1D] mb-1.5">
                  {t(language, 'orderNote')}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t(language, 'notePlaceholder')}
                  className="w-full h-12 px-4 rounded-2xl border border-[#E5DCE0] bg-[#FAFAFA] focus:bg-white text-sm focus:outline-none focus:border-[var(--color-rose-brand)] transition-colors"
                />
              </div>
            </div>

            {/* Dynamic Delivery Zones from Website Settings */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-sm font-semibold text-[#1F1A1D]">
                  {t(language, 'deliveryArea')}
                </label>
                {settings.freeDeliveryThreshold > 0 && (
                  <span className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                    Free over {formatTaka(settings.freeDeliveryThreshold, language)}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {zones.map((zone) => {
                  const selected = zone.id === activeZone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedZoneId(zone.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)]'
                          : 'border-[#E5DCE0] bg-white hover:border-[var(--color-rose-brand)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#1F1A1D]">{zone.label}</p>
                        <p className="text-xs font-bold tabular-nums shrink-0" style={{ color: 'var(--color-rose-deep)' }}>
                          {qualifiesFreeDelivery ? 'Free' : formatTaka(zone.charge, language)}
                        </p>
                      </div>
                      {zone.eta && <p className="mt-0.5 text-[11px] text-[#7B6D74]">{zone.eta}</p>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Payment Method — strictly 2 options */}
          <div className="bg-white rounded-3xl border border-[#EFE9EC] p-6 sm:p-8 space-y-4">
            <h2 className="font-sans text-lg font-bold text-[#1F1A1D]">
              {t(language, 'paymentMethod')} <span style={{ color: 'var(--color-rose-deep)' }}>*</span>
            </h2>

            <div className="space-y-3">
              {/* Cash on Delivery */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('cod');
                  setErrors((p) => ({ ...p, transactionId: '' }));
                }}
                className={`w-full p-4 sm:p-5 rounded-2xl border text-left flex items-start gap-4 transition-all cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)]'
                    : 'border-[#E5DCE0] bg-white hover:border-[var(--color-rose-brand)]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                    paymentMethod === 'cod' ? 'border-[var(--color-rose-brand)]' : 'border-[#C8BAC1]'
                  }`}
                >
                  {paymentMethod === 'cod' && (
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--color-rose-brand)' }} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-4.5 h-4.5" style={{ color: 'var(--color-rose-deep)' }} />
                    <span className="text-[15px] font-bold text-[#1F1A1D]">
                      {t(language, 'codOption')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#6E6067]">{t(language, 'codOptionDesc')}</p>
                </div>
              </button>

              {/* Dutch-Bangla Bank */}
              <div
                className={`rounded-2xl border transition-all ${
                  paymentMethod === 'dbbl'
                    ? 'border-[var(--color-rose-brand)] bg-[var(--color-rose-blush)]'
                    : 'border-[#E5DCE0] bg-white hover:border-[var(--color-rose-brand)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPaymentMethod('dbbl')}
                  className="w-full p-4 sm:p-5 text-left flex items-start gap-4 cursor-pointer"
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                      paymentMethod === 'dbbl' ? 'border-[var(--color-rose-brand)]' : 'border-[#C8BAC1]'
                    }`}
                  >
                    {paymentMethod === 'dbbl' && (
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--color-rose-brand)' }} />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4.5 h-4.5" style={{ color: 'var(--color-rose-deep)' }} />
                      <span className="text-[15px] font-bold text-[#1F1A1D]">
                        {t(language, 'dbblOption')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6E6067]">{t(language, 'dbblOptionDesc')}</p>
                  </div>
                </button>

                {paymentMethod === 'dbbl' && (
                  <div className="px-4 sm:px-5 pb-5 space-y-4">
                    <div className="bg-white rounded-2xl border border-[#F3D5E5] p-4 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A7B82]">
                            {t(language, 'dbblAccountLabel')}
                          </p>
                          <p className="mt-0.5 text-lg font-bold text-[#1F1A1D] tracking-wide tabular-nums">
                            {dbblNumber}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyDbbl}
                          className="h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                          style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-deep)' }}
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              {t(language, 'copiedAccount')}
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              {t(language, 'copyAccount')}
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-[#6E6067]">
                        {[settings.dbblAccountName, settings.dbblBranchName]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#1F1A1D] mb-1.5">
                        {t(language, 'transactionId')} <span style={{ color: 'var(--color-rose-deep)' }}>*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => {
                          setTransactionId(e.target.value);
                          if (errors.transactionId) {
                            setErrors((p) => ({ ...p, transactionId: '' }));
                          }
                        }}
                        placeholder={t(language, 'transactionPlaceholder')}
                        className={`w-full h-12 px-4 rounded-2xl border bg-white text-sm focus:outline-none transition-colors ${
                          errors.transactionId
                            ? 'border-rose-500'
                            : 'border-[#E5DCE0] focus:border-[var(--color-rose-brand)]'
                        }`}
                      />
                      {errors.transactionId && (
                        <p className="mt-1.5 text-xs text-rose-600">{errors.transactionId}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Order Summary */}
        <aside className="bg-white rounded-3xl border border-[#EFE9EC] p-6 sm:p-7 space-y-5 lg:sticky lg:top-28">
          <h2 className="font-sans text-lg font-bold text-[#1F1A1D]">
            {t(language, 'orderSummary')}
          </h2>

          <div className="max-h-72 overflow-y-auto space-y-3.5 pr-1">
            {cart.map((item) => (
              <div key={item.key} className="flex items-center gap-3">
                <div className="w-14 h-16 rounded-xl overflow-hidden bg-[#F8F3F5] shrink-0">
                  <SafeImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1F1A1D] truncate">{item.name}</p>
                  <p className="text-xs text-[#7B6D74]">
                    {[item.size, item.color, `×${item.quantity}`].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <p className="text-sm font-bold text-[#1F1A1D] tabular-nums shrink-0">
                  {formatTaka(item.price * item.quantity, language)}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#F2ECEF] space-y-2.5 text-sm tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#5E5258]">{t(language, 'subtotal')}</span>
              <span className="font-semibold text-[#1F1A1D]">
                {formatTaka(cartSubtotal, language)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5E5258] truncate pr-2">
                {t(language, 'deliveryCharge')} ({activeZone.label})
              </span>
              <span className="font-semibold text-[#1F1A1D] shrink-0">
                {deliveryCharge === 0 ? 'Free' : formatTaka(deliveryCharge, language)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#EFE9EC] flex justify-between items-baseline">
              <span className="text-base font-bold text-[#1F1A1D]">{t(language, 'total')}</span>
              <span className="text-xl font-bold" style={{ color: 'var(--color-rose-deep)' }}>
                {formatTaka(grandTotal, language)}
              </span>
            </div>
          </div>

          {submitError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-pink w-full h-13 rounded-full text-sm font-semibold cursor-pointer"
          >
            {submitting
              ? t(language, 'placingOrder')
              : `${t(language, 'placeOrder')} · ${formatTaka(grandTotal, language)}`}
          </button>
        </aside>
      </form>

      {/* Order Confirmation Modal */}
      {confirmation && (
        <div
          className="fixed inset-0 z-[95] bg-[#1F1A1D]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-8 text-center shadow-2xl animate-fade-up">
            <div
              className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-5"
              style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-brand)' }}
            >
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="font-display text-3xl font-bold text-[#1F1A1D] leading-tight">
              {t(language, 'orderSuccessTitle')}
            </h2>
            <p className="mt-3 text-sm text-[#6E6067]">{t(language, 'orderSuccessSub')}</p>

            <div className="mt-6 bg-[#FAFAFA] border border-[#EFE9EC] rounded-2xl p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#7B6D74]">{t(language, 'orderIdLabel')}</span>
                <span className="font-mono font-bold" style={{ color: 'var(--color-rose-deep)' }}>
                  {confirmation.orderCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7B6D74]">{t(language, 'paymentMethod')}</span>
                <span className="font-semibold text-[#1F1A1D]">
                  {confirmation.paymentMethod === 'cod'
                    ? t(language, 'codOption')
                    : t(language, 'dbblOption')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7B6D74]">{t(language, 'deliveryArea')}</span>
                <span className="font-medium text-[#1F1A1D] text-xs">{confirmation.deliveryZoneLabel}</span>
              </div>
              <div className="flex justify-between tabular-nums">
                <span className="text-[#7B6D74]">{t(language, 'total')}</span>
                <span className="font-bold text-[#1F1A1D]">
                  {formatTaka(confirmation.total, language)}
                </span>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to={`/track-order?q=${encodeURIComponent(confirmation.orderCode)}`}
                className="h-12 rounded-full border border-[#DFD6DB] text-sm font-semibold text-[#1F1A1D] hover:border-[var(--color-rose-brand)] flex items-center justify-center"
              >
                {language === 'bn' ? 'অর্ডার ট্র্যাক করুন' : 'Track Order'}
              </Link>
              <Link
                to="/shop"
                className="btn-pink h-12 rounded-full text-sm font-semibold inline-flex items-center justify-center"
              >
                {t(language, 'continueShopping')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
