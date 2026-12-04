import React, { useState } from 'react';
import { Building2, CalendarClock, CheckCircle2, FileUp, Loader2, PackageCheck, Repeat } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useStore } from '../context/StoreContext';
import { uploadAssetToCloudinary } from '../lib/cloudinary';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { BrandId } from '../types';

export const CorporatePage: React.FC = () => {
  const { user, userProfile, signInWithGoogle, companyProfile, notify } = useStore();

  const [activeTab, setActiveTab] = useState<'quote' | 'recurring'>('quote');

  // Corporate Quote State
  const [organizationName, setOrganizationName] = useState<string>(userProfile?.companyName || '');
  const [contactName, setContactName] = useState<string>(userProfile?.displayName || user?.displayName || '');
  const [contactEmail, setContactEmail] = useState<string>(user?.email || '');
  const [contactPhone, setContactPhone] = useState<string>(userProfile?.phone || '');
  const [industry, setIndustry] = useState<string>(companyProfile.industriesServed[0] || 'Corporate & Financial Services');
  const [brand, setBrand] = useState<BrandId | 'both'>('avenue');
  const [itemsSummary, setItemsSummary] = useState<string>('');
  const [quantityEstimate, setQuantityEstimate] = useState<number>(250);
  const [needsDesignAssistance, setNeedsDesignAssistance] = useState<boolean>(false);
  const [artworkUrl, setArtworkUrl] = useState<string>('');
  const [artworkFilename, setArtworkFilename] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);
  const [quoteSubmitting, setQuoteSubmitting] = useState<boolean>(false);
  const [quoteSubmittedRef, setQuoteSubmittedRef] = useState<string>('');

  // Recurring Supply State
  const [recCompany, setRecCompany] = useState<string>(userProfile?.companyName || '');
  const [recEmail, setRecEmail] = useState<string>(user?.email || '');
  const [recBrand, setRecBrand] = useState<BrandId | 'both'>('avenue');
  const [frequency, setFrequency] = useState<'weekly' | 'monthly' | 'quarterly'>('monthly');
  const [itemsDescription, setItemsDescription] = useState<string>('');
  const [estimatedQuantity, setEstimatedQuantity] = useState<number>(500);
  const [nextRenewalDate, setNextRenewalDate] = useState<string>(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [reminderDaysBefore, setReminderDaysBefore] = useState<number>(7);
  const [recSubmitting, setRecSubmitting] = useState<boolean>(false);
  const [recSubmitted, setRecSubmitted] = useState<boolean>(false);

  const handleArtworkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAssetToCloudinary(file, '1704-avenue/corporate-quotes');
      setArtworkUrl(res.url);
      setArtworkFilename(res.filename);
      notify(`Attached ${res.filename}`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'File upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      notify('Please sign in first to submit and track your corporate quotation.', 'error');
      return;
    }

    setQuoteSubmitting(true);
    const quoteId = `qt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const quoteNumber = `QT-${String(Date.now()).slice(-6)}`;

    try {
      await setDoc(doc(db, 'quotes', quoteId), {
        id: quoteId,
        quoteNumber,
        userId: user.uid,
        brand,
        organizationName: organizationName.trim(),
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim() || user.email || '',
        contactPhone: contactPhone.trim(),
        industry,
        itemsSummary: itemsSummary.trim(),
        quantityEstimate: Math.max(1, quantityEstimate),
        needsDesignAssistance,
        artworkUrl,
        artworkFilename,
        quotedAmountNgn: null,
        adminNotes: '',
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `quotes/${quoteId}`));

      setQuoteSubmittedRef(quoteNumber);
      setItemsSummary('');
      setArtworkFilename('');
      setArtworkUrl('');
      notify(`Quotation ${quoteNumber} submitted.`, 'success');
    } finally {
      setQuoteSubmitting(false);
    }
  };

  const handleRecurringSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      notify('Please sign in first to set up a recurring print supply schedule.', 'error');
      return;
    }

    setRecSubmitting(true);
    const planId = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    try {
      await setDoc(doc(db, 'recurringPlans', planId), {
        id: planId,
        userId: user.uid,
        companyName: recCompany.trim(),
        contactEmail: recEmail.trim() || user.email || '',
        brand: recBrand,
        frequency,
        itemsDescription: itemsDescription.trim(),
        estimatedQuantity: Math.max(1, estimatedQuantity),
        nextRenewalDate,
        reminderDaysBefore,
        status: 'requested',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `recurringPlans/${planId}`));

      setRecSubmitted(true);
      setItemsDescription('');
      notify('Recurring print supply request logged.', 'success');
    } finally {
      setRecSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF9FC] min-h-screen">
      {/* Header */}
      <section className="bg-white border-b border-[#E6DDF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[#3B0A6E] font-semibold">
              Corporate Solutions &amp; Bulk Procurement
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#14111A] leading-tight">
              Enterprise printing, packaging &amp; recurring supply programs
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Partner with 1704 Avenue and 1704 Crafted for multi-branch corporate branding, promotional merchandise, product and food packaging, and scheduled replenishment runs.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] space-y-2">
              <Building2 className="w-5 h-5 text-[#3B0A6E]" />
              <h2 className="text-sm font-semibold text-[#14111A]">Bulk Corporate Printing</h2>
              <p className="text-xs text-slate-600">ID cards, letterheads, signage, and branded apparel at scale.</p>
            </div>
            <div className="p-5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] space-y-2">
              <PackageCheck className="w-5 h-5 text-[#3B0A6E]" />
              <h2 className="text-sm font-semibold text-[#14111A]">Packaging Supply</h2>
              <p className="text-xs text-slate-600">Corrugated cartons, retail bags, food boxes, and stickers.</p>
            </div>
            <div className="p-5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] space-y-2 sm:col-span-2">
              <Repeat className="w-5 h-5 text-[#3B0A6E]" />
              <h2 className="text-sm font-semibold text-[#14111A]">Weekly, Monthly &amp; Quarterly Supply</h2>
              <p className="text-xs text-slate-600">
                Lock in predictable print cycles with renewal reminders before stock runs low.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Forms Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex p-1 bg-white border border-[#E6DDF2] rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('quote')}
              className={`px-5 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'quote' ? 'bg-[#3B0A6E] text-white' : 'text-slate-600 hover:text-[#14111A]'
              }`}
            >
              Corporate Quotation Request
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('recurring')}
              className={`px-5 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'recurring' ? 'bg-[#3B0A6E] text-white' : 'text-slate-600 hover:text-[#14111A]'
              }`}
            >
              Recurring Print Supply Setup
            </button>
          </div>

          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-4 py-2 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg hover:bg-[#27054B] cursor-pointer"
            >
              Sign In with Google to Submit
            </button>
          )}
        </div>

        {activeTab === 'quote' ? (
          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#14111A]">
                Request Corporate or Custom Quotation
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Provide your organization details, product requirements, and artwork files. You will receive formal pricing directly in your dashboard.
              </p>
            </div>

            {quoteSubmittedRef && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-800">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  Quotation <strong>{quoteSubmittedRef}</strong> received. Track its status in your Customer Account dashboard.
                </span>
              </div>
            )}

            <form onSubmit={handleQuoteSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Organization Name</label>
                  <input
                    type="text"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="e.g., Meridian Foods Ltd."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Industry Sector</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  >
                    {companyProfile.industriesServed.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Person</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Work Email</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Division</label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value as BrandId | 'both')}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  >
                    <option value="avenue">1704 Avenue (Corporate, Signage &amp; Packaging)</option>
                    <option value="crafted">1704 Crafted (Luxury Events &amp; Hospitality)</option>
                    <option value="both">Combined 1704 Avenue + 1704 Crafted</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Total Estimated Units</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantityEstimate}
                    onChange={(e) => setQuantityEstimate(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Required Products, Quantities &amp; Project Description
                </label>
                <textarea
                  rows={4}
                  required
                  value={itemsSummary}
                  onChange={(e) => setItemsSummary(e.target.value)}
                  placeholder="List items needed (e.g., 500 Kraft Delivery Bags, 200 PVC ID Cards, 5 Roll-up Banners), preferred dimensions, finishes, and target delivery date..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <label className="flex items-center justify-center gap-2.5 p-3.5 rounded-xl border border-dashed border-[#C9B6E4] hover:border-[#3B0A6E] bg-[#FAF9FC] cursor-pointer text-xs font-medium text-[#14111A]">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4 text-[#3B0A6E]" />}
                  <span className="truncate">
                    {artworkFilename ? `Uploaded: ${artworkFilename}` : 'Upload Brand Brief or Artwork'}
                  </span>
                  <input type="file" onChange={handleArtworkUpload} className="sr-only" />
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needsDesignAssistance}
                    onChange={(e) => setNeedsDesignAssistance(e.target.checked)}
                    className="rounded accent-[#3B0A6E]"
                  />
                  <span>Request 1704 Avenue studio design assistance</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={quoteSubmitting}
                className="px-6 py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {quoteSubmitting ? 'Submitting Quotation...' : 'Submit Corporate Quotation'}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3">
              <CalendarClock className="w-6 h-6 text-[#3B0A6E] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#14111A]">
                  Recurring Print Supply Arrangement
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Ideal for restaurants, retail chains, offices, and event venues needing scheduled weekly, monthly, or quarterly print replenishment with renewal reminders.
                </p>
              </div>
            </div>

            {recSubmitted && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-800">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  Recurring supply request saved. You can monitor renewal dates and pause/adjust cadence from your Customer Dashboard.
                </span>
              </div>
            )}

            <form onSubmit={handleRecurringSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Name</label>
                  <input
                    type="text"
                    required
                    value={recCompany}
                    onChange={(e) => setRecCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Billing / Operations Email</label>
                  <input
                    type="email"
                    required
                    value={recEmail}
                    onChange={(e) => setRecEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Replenishment Cadence</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as 'weekly' | 'monthly' | 'quarterly')}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">First Delivery / Renewal Date</label>
                  <input
                    type="date"
                    required
                    value={nextRenewalDate}
                    onChange={(e) => setNextRenewalDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Reminder Lead Days</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={reminderDaysBefore}
                    onChange={(e) => setReminderDaysBefore(Math.max(1, Math.min(60, Number(e.target.value) || 7)))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Brand Division</label>
                  <select
                    value={recBrand}
                    onChange={(e) => setRecBrand(e.target.value as BrandId | 'both')}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  >
                    <option value="avenue">1704 Avenue (Packaging, Food &amp; Office Print)</option>
                    <option value="crafted">1704 Crafted (Hospitality &amp; Event Stationery)</option>
                    <option value="both">Both Divisions</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Units per Cycle</label>
                  <input
                    type="number"
                    min={1}
                    value={estimatedQuantity}
                    onChange={(e) => setEstimatedQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Recurring Items Specification</label>
                <textarea
                  rows={3}
                  required
                  value={itemsDescription}
                  onChange={(e) => setItemsDescription(e.target.value)}
                  placeholder="e.g., 1,000 Branded Kraft Food Delivery Bags + 500 Pizza Boxes + 1,000 Greaseproof Wrapping Sheets monthly..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                />
              </div>

              <button
                type="submit"
                disabled={recSubmitting}
                className="px-6 py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {recSubmitting ? 'Saving Schedule...' : 'Request Recurring Print Supply'}
              </button>
            </form>
          </div>
        )}
      </section>
    </div>
  );
};
