import React, { useState } from 'react';
import { CheckCircle2, CreditCard, FileText, Lock, ShieldCheck } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useStore } from '../context/StoreContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { Address, BrandId, Order } from '../types';
import { InvoiceModal } from './InvoiceModal';

export const CheckoutPage: React.FC = () => {
  const {
    user,
    userProfile,
    signInWithGoogle,
    cart,
    cartSubtotalNgn,
    cartHasUnpricedItems,
    clearCart,
    navigate,
    notify,
    integrations,
  } = useStore();

  const savedAddresses = userProfile?.addresses || [];
  const [recipientName, setRecipientName] = useState<string>(userProfile?.displayName || user?.displayName || '');
  const [phone, setPhone] = useState<string>(userProfile?.phone || '');
  const [street, setStreet] = useState<string>(savedAddresses[0]?.street || '');
  const [city, setCity] = useState<string>(savedAddresses[0]?.city || 'Lagos');
  const [stateName, setStateName] = useState<string>(savedAddresses[0]?.state || 'Lagos');
  const [notes, setNotes] = useState<string>('');
  const [provider, setProvider] = useState<'paystack' | 'flutterwave'>('paystack');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [invoiceOpen, setInvoiceOpen] = useState<boolean>(false);

  const formatNgn = (amount: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  const applySavedAddress = (addr: Address) => {
    setRecipientName(addr.recipientName);
    setPhone(addr.phone);
    setStreet(addr.street);
    setCity(addr.city);
    setStateName(addr.state);
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="bg-white border border-[#E6DDF2] rounded-2xl p-8 sm:p-10 space-y-6">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] text-[#3B0A6E] font-semibold">
              Order Confirmed
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#14111A]">
              Order {confirmedOrder.orderNumber} logged
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {confirmedOrder.paymentStatus === 'paid'
                ? 'Your payment has been verified and your job is queued for pre-press artwork verification.'
                : 'Your unified order has been logged for admin pricing confirmation and payable invoice generation.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] text-xs">
            <div>
              <span className="text-slate-500 block">Order Reference</span>
              <span className="font-mono font-semibold text-[#14111A] mt-0.5 block">
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Payment Status</span>
              <span className="font-semibold text-[#14111A] capitalize mt-0.5 block">
                {confirmedOrder.paymentStatus.replace('_', ' ')}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Production Stage</span>
              <span className="font-semibold text-[#3B0A6E] capitalize mt-0.5 block">
                {confirmedOrder.productionStage.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setInvoiceOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] cursor-pointer"
            >
              <FileText className="w-4 h-4" /> View / Download Invoice
            </button>
            <button
              type="button"
              onClick={() => navigate('account')}
              className="px-5 py-2.5 border border-[#E6DDF2] text-[#14111A] text-sm font-semibold rounded-lg hover:bg-[#FAF9FC] cursor-pointer"
            >
              Track Production Progress
            </button>
          </div>
        </div>

        <InvoiceModal order={invoiceOpen ? confirmedOrder : null} onClose={() => setInvoiceOpen(false)} />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#14111A]">Your bag is empty</h1>
        <p className="text-sm text-slate-600">Add items from 1704 Avenue or 1704 Crafted before checking out.</p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="px-6 py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg cursor-pointer"
        >
          Browse Storefront
        </button>
      </div>
    );
  }

  const canPayOnline = !cartHasUnpricedItems && cartSubtotalNgn > 0;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      notify('Please sign in with Google to place and track your order.', 'error');
      return;
    }
    if (!recipientName.trim() || !phone.trim() || !street.trim() || !city.trim() || !stateName.trim()) {
      notify('Please complete your delivery address details.', 'error');
      return;
    }

    setSubmitting(true);
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const orderNumber = `1704-${String(Date.now()).slice(-6)}`;
    const brandsIncluded = Array.from(new Set(cart.map((c) => c.brand))) as BrandId[];

    const shippingAddress: Address = {
      id: `addr-${Date.now()}`,
      label: 'Delivery',
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      street: street.trim(),
      city: city.trim(),
      state: stateName.trim(),
    };

    const items = cart.map((c) => ({
      productId: c.productId,
      productName: c.productName,
      brand: c.brand,
      quantity: c.quantity,
      unitPriceNgn: c.unitPriceNgn,
      lineTotalNgn: c.pricingConfigured && typeof c.unitPriceNgn === 'number' ? c.unitPriceNgn * c.quantity : 0,
      selectedMaterial: c.selectedMaterial,
      selectedSize: c.selectedSize,
      selectedFinish: c.selectedFinish,
      artworkUrl: c.artworkUrl || '',
      artworkFilename: c.artworkFilename || '',
      needsDesignAssistance: c.needsDesignAssistance,
      customNotes: c.customNotes || '',
    }));

    try {
      let paymentReference = '';
      let paymentStatus: Order['paymentStatus'] = canPayOnline ? 'pending' : 'awaiting_pricing';
      const chosenProvider: Order['paymentProvider'] = canPayOnline ? provider : 'quote_pending';

      // Create initial order record in Firestore first
      const orderDoc: Record<string, unknown> = {
        id: orderId,
        orderNumber,
        userId: user.uid,
        customerEmail: user.email || '',
        customerName: recipientName.trim(),
        brandsIncluded,
        items,
        subtotalNgn: cartSubtotalNgn,
        hasUnpricedItems: cartHasUnpricedItems,
        paymentProvider: chosenProvider,
        paymentReference: '',
        paymentStatus,
        productionStage: 'order_received',
        shippingAddress,
        notes: notes.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'orders', orderId), orderDoc).catch((err) =>
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`)
      );

      if (canPayOnline) {
        const initEndpoint =
          provider === 'paystack'
            ? '/api/payments/paystack/initialize'
            : '/api/payments/flutterwave/initialize';

        const initRes = await fetch(initEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: user.email,
            name: recipientName.trim(),
            amountNgn: cartSubtotalNgn,
            orderNumber,
            callbackUrl: window.location.href,
            redirectUrl: window.location.href,
          }),
        });

        const initData = (await initRes.json()) as {
          mode: 'demo' | 'live';
          reference?: string;
          authorizationUrl?: string;
          error?: string;
        };

        if (!initRes.ok || !initData.reference) {
          throw new Error(initData.error || 'Payment initialization failed.');
        }

        paymentReference = initData.reference;

        // Server-side verification step
        const verifyRes = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider, reference: paymentReference }),
        });
        const verifyData = (await verifyRes.json()) as { verified?: boolean; mode?: string };

        if (verifyData.verified) {
          paymentStatus = 'paid';
          await setDoc(
            doc(db, 'orders', orderId),
            {
              paymentStatus: 'paid',
              paymentReference,
              paymentProvider: provider,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`));
        }
      }

      const finalOrder: Order = {
        id: orderId,
        orderNumber,
        userId: user.uid,
        customerEmail: user.email || '',
        customerName: recipientName.trim(),
        brandsIncluded,
        items,
        subtotalNgn: cartSubtotalNgn,
        hasUnpricedItems: cartHasUnpricedItems,
        paymentProvider: chosenProvider,
        paymentReference,
        paymentStatus,
        productionStage: 'order_received',
        shippingAddress,
        notes: notes.trim(),
      };

      clearCart();
      setConfirmedOrder(finalOrder);
      notify(`Order ${orderNumber} placed successfully.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to complete checkout.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF9FC] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E6DDF2] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#E6DDF2] pb-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[#3B0A6E] font-semibold">
              Unified Checkout
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#14111A] mt-1">
              Delivery &amp; Payment
            </h1>
          </div>

          {!user ? (
            <div className="p-6 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] space-y-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#3B0A6E] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#14111A]">Sign in to place your order</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Signing in connects your 1704 Avenue and 1704 Crafted items to live production tracking, saved addresses, and downloadable invoices.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-5 py-2.5 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} className="space-y-6">
              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Saved Delivery Addresses
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="text-left p-3 rounded-lg border border-[#E6DDF2] hover:border-[#3B0A6E] text-xs space-y-0.5 cursor-pointer"
                      >
                        <p className="font-semibold text-[#14111A]">{addr.label}</p>
                        <p className="text-slate-600">{addr.street}, {addr.city}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Recipient Name</label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234..."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Street Address</label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">State</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Delivery / Production Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional delivery timeline or event date..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                />
              </div>

              {canPayOnline ? (
                <div className="space-y-3 pt-2 border-t border-[#E6DDF2]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Nigerian Payment Gateway (NGN)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setProvider('paystack')}
                      className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                        provider === 'paystack'
                          ? 'border-[#3B0A6E] bg-[#F3EDF9]'
                          : 'border-[#E6DDF2] hover:border-[#3B0A6E]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#14111A]">Paystack</span>
                        <CreditCard className="w-4 h-4 text-[#3B0A6E]" />
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        Cards, bank transfer &amp; USSD {integrations.paystack.configured ? '· Live' : '· Demo Verification'}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setProvider('flutterwave')}
                      className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                        provider === 'flutterwave'
                          ? 'border-[#3B0A6E] bg-[#F3EDF9]'
                          : 'border-[#E6DDF2] hover:border-[#3B0A6E]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#14111A]">Flutterwave</span>
                        <CreditCard className="w-4 h-4 text-[#3B0A6E]" />
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        NGN cards &amp; bank payments {integrations.flutterwave.configured ? '· Live' : '· Demo Verification'}
                      </p>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#3B0A6E] shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-600 leading-relaxed">
                    <strong className="text-[#14111A] block font-semibold">Custom Pricing &amp; Invoice Workflow</strong>
                    One or more items in your bag do not have a preset unit price configured in Admin yet. Submitting this order generates an official quote-order reference and notifies our desk to assign final pricing for online payment.
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Processing Order...'
                  : canPayOnline
                    ? `Pay ${formatNgn(cartSubtotalNgn)} via ${provider === 'paystack' ? 'Paystack' : 'Flutterwave'}`
                    : 'Submit Unified Order for Pricing'}
              </button>
            </form>
          )}
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5 bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#14111A] border-b border-[#E6DDF2] pb-3">
            Order Summary ({cart.length})
          </h2>

          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.cartItemId} className="flex items-start justify-between gap-3 text-sm pb-3 border-b border-slate-100">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-[#3B0A6E]">
                    {item.brand === 'crafted' ? '1704 Crafted' : '1704 Avenue'}
                  </p>
                  <p className="font-medium text-[#14111A]">{item.productName}</p>
                  <p className="text-xs text-slate-500">
                    Qty {item.quantity} · {item.selectedMaterial}
                  </p>
                </div>
                <div className="font-mono tabular-nums text-xs font-semibold text-[#14111A] shrink-0">
                  {item.pricingConfigured && typeof item.unitPriceNgn === 'number'
                    ? formatNgn(item.unitPriceNgn * item.quantity)
                    : 'Quote'}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Configured Subtotal</span>
              <span className="font-mono tabular-nums text-lg font-bold text-[#14111A]">
                {cartSubtotalNgn > 0 ? formatNgn(cartSubtotalNgn) : 'Awaiting Quote'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
