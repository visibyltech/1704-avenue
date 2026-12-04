import React, { useState } from 'react';
import { BellRing, Check, FileText, LogOut, MapPin, Package, Plus, Repeat, Shield, Trash2 } from 'lucide-react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { PRODUCTION_STAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { Address, Order } from '../types';
import { InvoiceModal } from './InvoiceModal';

export const CustomerDashboard: React.FC = () => {
  const {
    user,
    authReady,
    userProfile,
    isAdmin,
    signInWithGoogle,
    logout,
    orders,
    quotes,
    recurringPlans,
    navigate,
    notify,
    refreshUserProfile,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'quotes' | 'recurring' | 'addresses'>('orders');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Profile & Address state
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [companyName, setCompanyName] = useState(userProfile?.companyName || '');
  const [newLabel, setNewLabel] = useState('Office');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#FAF9FC] min-h-screen py-20 px-4">
        <div className="max-w-md mx-auto bg-white border border-[#E6DDF2] rounded-2xl p-8 text-center space-y-5">
          <p className="text-xs uppercase tracking-[0.14em] text-[#3B0A6E] font-semibold">
            1704 Unified Account
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#14111A]">
            Sign in to your account
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Access your 1704 Avenue and 1704 Crafted orders, live production tracking, downloadable invoices, custom quotations, and recurring print supply schedules.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] transition-colors cursor-pointer"
          >
            Sign In / Register with Google
          </button>
        </div>
      </div>
    );
  }

  const formatNgn = (amount: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  const handleQuoteDecision = async (quoteId: string, decision: 'approved' | 'declined') => {
    try {
      await updateDoc(doc(db, 'quotes', quoteId), {
        status: decision,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `quotes/${quoteId}`));
      notify(`Quotation ${decision}.`, 'success');
    } catch {
      // handled
    }
  };

  const handleRecurringToggle = async (planId: string, nextStatus: 'paused' | 'active' | 'cancelled') => {
    try {
      await updateDoc(doc(db, 'recurringPlans', planId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `recurringPlans/${planId}`));
      notify(`Recurring plan updated to ${nextStatus}.`, 'success');
    } catch {
      // handled
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: (displayName || userProfile?.displayName || user.displayName || 'Customer').trim(),
        phone: phone.trim(),
        companyName: companyName.trim(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
      await refreshUserProfile();
      notify('Profile updated.', 'success');
    } catch {
      // handled
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim() || !newCity.trim() || !newState.trim()) return;
    const current = userProfile?.addresses || [];
    const added: Address = {
      id: `addr-${Date.now()}`,
      label: newLabel.trim() || 'Address',
      recipientName: displayName || userProfile?.displayName || user.displayName || 'Customer',
      phone: phone || userProfile?.phone || '',
      street: newStreet.trim(),
      city: newCity.trim(),
      state: newState.trim(),
    };
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        addresses: [...current, added],
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
      await refreshUserProfile();
      setNewStreet('');
      setNewCity('');
      setNewState('');
      notify('Delivery address saved.', 'success');
    } catch {
      // handled
    }
  };

  const handleRemoveAddress = async (id: string) => {
    const current = userProfile?.addresses || [];
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        addresses: current.filter((a) => a.id !== id),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
      await refreshUserProfile();
      notify('Address removed.', 'default');
    } catch {
      // handled
    }
  };

  const myOrders = orders.filter((o) => o.userId === user.uid);
  const myQuotes = quotes.filter((q) => q.userId === user.uid);
  const myPlans = recurringPlans.filter((p) => p.userId === user.uid);

  return (
    <div className="bg-[#FAF9FC] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Account Header */}
        <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.14em] text-[#3B0A6E] font-semibold">
              Customer Account
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#14111A]">
              {userProfile?.displayName || user.displayName || user.email}
            </h1>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg hover:bg-[#27054B] cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" /> Open Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E6DDF2] text-slate-700 text-xs font-semibold rounded-lg hover:bg-[#FAF9FC] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'orders', label: `Orders & Tracking (${myOrders.length})` },
              { id: 'quotes', label: `Quotations (${myQuotes.length})` },
              { id: 'recurring', label: `Recurring Supply (${myPlans.length})` },
              { id: 'addresses', label: 'Profile & Addresses' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id
                  ? 'bg-[#3B0A6E] text-white'
                  : 'bg-white border border-[#E6DDF2] text-slate-700 hover:border-[#3B0A6E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div className="space-y-6">
            {myOrders.length === 0 ? (
              <div className="bg-white border border-[#E6DDF2] rounded-2xl p-12 text-center space-y-3">
                <Package className="w-8 h-8 text-[#3B0A6E] mx-auto" />
                <p className="font-display text-xl font-semibold text-[#14111A]">No orders yet</p>
                <p className="text-sm text-slate-600">Orders from 1704 Avenue and 1704 Crafted will appear here with live production stages.</p>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="px-5 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              myOrders.map((order) => {
                const currentStageIndex = PRODUCTION_STAGES.findIndex((s) => s.id === order.productionStage);
                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-[#14111A]">{order.orderNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {order.brandsIncluded
                              .map((b) => (b === 'crafted' ? '1704 Crafted' : '1704 Avenue'))
                              .join(' + ')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize font-medium text-[#3B0A6E]">
                            {order.paymentStatus.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#14111A]">
                          {order.items.length} item{order.items.length === 1 ? '' : 's'} ·{' '}
                          <span className="font-mono tabular-nums">
                            {order.subtotalNgn > 0 ? formatNgn(order.subtotalNgn) : 'Awaiting Pricing'}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E6DDF2] text-xs font-semibold text-[#14111A] rounded-lg hover:bg-[#FAF9FC] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#3B0A6E]" /> Download Invoice
                      </button>
                    </div>

                    {/* Stepped Production Progress Bar */}
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Printing &amp; Production Progress
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                        {PRODUCTION_STAGES.map((stage, idx) => {
                          const completed = idx <= currentStageIndex;
                          const current = idx === currentStageIndex;
                          return (
                            <div
                              key={stage.id}
                              className={`p-2.5 rounded-lg border text-xs ${
                                current
                                  ? 'bg-[#3B0A6E] text-white border-[#3B0A6E]'
                                  : completed
                                    ? 'bg-[#F3EDF9] text-[#3B0A6E] border-[#E6DDF2]'
                                    : 'bg-slate-50 text-slate-400 border-slate-200'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 font-semibold">
                                <span className="truncate">{stage.label}</span>
                                {completed && <Check className="w-3 h-3 shrink-0" />}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Items List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      {order.items.map((it, i) => (
                        <div key={i} className="p-3 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] text-xs space-y-1">
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#3B0A6E]">
                            {it.brand === 'crafted' ? '1704 Crafted' : '1704 Avenue'}
                          </span>
                          <p className="font-semibold text-[#14111A]">
                            {it.productName} × {it.quantity}
                          </p>
                          <p className="text-slate-500">
                            {it.selectedMaterial} · {it.selectedSize} · {it.selectedFinish}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Quotations Tab */}
        {tab === 'quotes' && (
          <div className="space-y-4">
            {myQuotes.length === 0 ? (
              <div className="bg-white border border-[#E6DDF2] rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm text-slate-600">No custom quotations submitted yet.</p>
                <button
                  type="button"
                  onClick={() => navigate('corporate')}
                  className="px-5 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Request a Quotation
                </button>
              </div>
            ) : (
              myQuotes.map((q) => (
                <div key={q.id} className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#3B0A6E]">{q.quoteNumber}</span>
                      <span className="mx-2 text-slate-300">·</span>
                      <span className="text-xs font-medium text-slate-600 capitalize">{q.status}</span>
                      <h3 className="text-base font-semibold text-[#14111A] mt-0.5">{q.organizationName}</h3>
                    </div>
                    {typeof q.quotedAmountNgn === 'number' && q.quotedAmountNgn > 0 && (
                      <div className="text-right">
                        <span className="text-xs text-slate-500 block">Quoted Total</span>
                        <span className="font-mono tabular-nums text-lg font-bold text-[#14111A]">
                          {formatNgn(q.quotedAmountNgn)}
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-slate-600">{q.itemsSummary}</p>
                  {q.adminNotes && (
                    <p className="text-xs bg-[#FAF9FC] border border-[#E6DDF2] rounded-lg p-3 text-slate-700">
                      <strong>Desk Notes:</strong> {q.adminNotes}
                    </p>
                  )}
                  {q.status === 'priced' && (
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => handleQuoteDecision(q.id, 'approved')}
                        className="px-4 py-2 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Approve Quote
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuoteDecision(q.id, 'declined')}
                        className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Recurring Supply Tab */}
        {tab === 'recurring' && (
          <div className="space-y-4">
            {myPlans.length === 0 ? (
              <div className="bg-white border border-[#E6DDF2] rounded-2xl p-10 text-center space-y-3">
                <Repeat className="w-7 h-7 text-[#3B0A6E] mx-auto" />
                <p className="text-sm text-slate-600">No recurring print supply plans active.</p>
                <button
                  type="button"
                  onClick={() => navigate('corporate')}
                  className="px-5 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Schedule Recurring Supply
                </button>
              </div>
            ) : (
              myPlans.map((plan) => (
                <div key={plan.id} className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#3B0A6E] font-semibold">
                        {plan.frequency} · {plan.status}
                      </p>
                      <h3 className="text-base font-semibold text-[#14111A]">{plan.companyName}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600 bg-[#FAF9FC] px-3 py-1.5 rounded-lg border border-[#E6DDF2]">
                      <BellRing className="w-3.5 h-3.5 text-[#3B0A6E]" />
                      <span>Next Renewal: {plan.nextRenewalDate}</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">{plan.itemsDescription}</p>
                  {plan.status !== 'cancelled' && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {plan.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleRecurringToggle(plan.id, 'paused')}
                          className="px-3.5 py-1.5 border border-[#E6DDF2] text-xs font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          Pause Schedule
                        </button>
                      )}
                      {plan.status === 'paused' && (
                        <button
                          type="button"
                          onClick={() => handleRecurringToggle(plan.id, 'active')}
                          className="px-3.5 py-1.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Resume Schedule
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRecurringToggle(plan.id, 'cancelled')}
                        className="px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        Cancel Plan
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Profile & Addresses Tab */}
        {tab === 'addresses' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={handleSaveProfile} className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#14111A]">Account Profile</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={displayName || userProfile?.displayName || ''}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-[#E6DDF2] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone || userProfile?.phone || ''}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-[#E6DDF2] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Organization</label>
                <input
                  type="text"
                  value={companyName || userProfile?.companyName || ''}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-[#E6DDF2] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg hover:bg-[#27054B] cursor-pointer"
              >
                Save Profile
              </button>
            </form>

            <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-xl font-semibold text-[#14111A]">Saved Addresses</h2>

              <div className="space-y-3">
                {(userProfile?.addresses || []).map((addr) => (
                  <div
                    key={addr.id}
                    className="p-3.5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#3B0A6E] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-[#14111A]">{addr.label}</p>
                        <p className="text-slate-600">
                          {addr.street}, {addr.city}, {addr.state}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAddress(addr.id)}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="space-y-3 pt-3 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700">Add New Delivery Address</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Label (e.g. Lagos HQ)"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Street Address"
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="State"
                    value={newState}
                    onChange={(e) => setNewState(e.target.value)}
                    className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Address
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
