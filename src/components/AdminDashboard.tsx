import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Database,
  FileImage,
  FileText,
  Lock,
  Plus,
  Repeat,
  Settings,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { CATEGORIES, PRODUCTION_STAGES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { uploadAssetToCloudinary } from '../lib/cloudinary';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { AdminMember, BrandId, Order, Product, ProductionStage, Quotation, RecurringSupplyPlan } from '../types';
import { InvoiceModal } from './InvoiceModal';

type AdminTab =
  | 'overview'
  | 'orders-avenue'
  | 'orders-crafted'
  | 'orders-all'
  | 'catalog'
  | 'artwork'
  | 'quotes'
  | 'recurring'
  | 'customers'
  | 'staff'
  | 'settings';

export const AdminDashboard: React.FC = () => {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    products,
    orders,
    quotes,
    recurringPlans,
    admins,
    customers,
    inquiries,
    companyProfile,
    integrations,
    seedCatalogToFirestore,
    notify,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [priceInput, setPriceInput] = useState<string>('');
  const [moqInput, setMoqInput] = useState<number>(1);
  const [leadDaysInput, setLeadDaysInput] = useState<number>(5);
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [uploadingImg, setUploadingImg] = useState<boolean>(false);

  // Add New Product modal state
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProdBrand, setNewProdBrand] = useState<BrandId>('avenue');
  const [newProdCat, setNewProdCat] = useState<string>('corporate-branding');
  const [newProdName, setNewProdName] = useState('');
  const [newProdSummary, setNewProdSummary] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdMoq, setNewProdMoq] = useState(20);

  // Staff Role form
  const [staffUid, setStaffUid] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState<AdminMember['role']>('production_manager');

  // Company Profile Editor state
  const [missionDraft, setMissionDraft] = useState(companyProfile.mission);
  const [visionDraft, setVisionDraft] = useState(companyProfile.vision);
  const [valuesDraft, setValuesDraft] = useState(companyProfile.coreValues.join('\n'));
  const [industriesDraft, setIndustriesDraft] = useState(companyProfile.industriesServed.join('\n'));
  const [clientsDraft, setClientsDraft] = useState(companyProfile.corporateClients.join('\n'));
  const [emailDraft, setEmailDraft] = useState(companyProfile.contactEmail || '');
  const [phoneDraft, setPhoneDraft] = useState(companyProfile.contactPhone || '');
  const [addressDraft, setAddressDraft] = useState(companyProfile.officeAddress || '');

  // Quote Pricing draft map
  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});
  const [quoteNotes, setQuoteNotes] = useState<Record<string, string>>({});

  const avenueOrders = useMemo(
    () => orders.filter((o) => o.brandsIncluded.includes('avenue')),
    [orders]
  );
  const craftedOrders = useMemo(
    () => orders.filter((o) => o.brandsIncluded.includes('crafted')),
    [orders]
  );

  const metrics = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const totalRevenue = paidOrders.reduce((s, o) => s + (o.subtotalNgn || 0), 0);
    const avenueRev = paidOrders.reduce(
      (s, o) =>
        s +
        o.items
          .filter((i) => i.brand === 'avenue')
          .reduce((x, i) => x + (i.lineTotalNgn || 0), 0),
      0
    );
    const craftedRev = paidOrders.reduce(
      (s, o) =>
        s +
        o.items
          .filter((i) => i.brand === 'crafted')
          .reduce((x, i) => x + (i.lineTotalNgn || 0), 0),
      0
    );
    const pricedCount = products.filter((p) => p.pricingConfigured).length;
    return { totalRevenue, avenueRev, craftedRev, pricedCount };
  }, [orders, products]);

  const formatNgn = (amount: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  if (!user) {
    return (
      <div className="bg-[#FAF9FC] min-h-screen py-20 px-4">
        <div className="max-w-md mx-auto bg-white border border-[#E6DDF2] rounded-2xl p-8 text-center space-y-5">
          <Lock className="w-8 h-8 text-[#3B0A6E] mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#14111A]">
            Central Administration Login
          </h1>
          <p className="text-sm text-slate-600">
            Sign in with an authorized 1704 Avenue administrator account to manage catalog pricing, orders, quotes, and staff permissions.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-[#FAF9FC] min-h-screen py-20 px-4">
        <div className="max-w-lg mx-auto bg-white border border-[#E6DDF2] rounded-2xl p-8 text-center space-y-4">
          <ShieldCheck className="w-8 h-8 text-amber-600 mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#14111A]">Administrator Access Required</h1>
          <p className="text-sm text-slate-600">
            Signed in as <strong>{user.email}</strong>. This account does not have central administration permissions.
          </p>
        </div>
      </div>
    );
  }

  const openProductEditor = (prod: Product) => {
    setEditingProduct(prod);
    setPriceInput(prod.basePriceNgn !== null ? String(prod.basePriceNgn) : '');
    setMoqInput(prod.minOrderQty);
    setLeadDaysInput(prod.leadTimeDays);
    setImageUrlInput(prod.imageUrl || '');
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const res = await uploadAssetToCloudinary(file, '1704-avenue/products');
      setImageUrlInput(res.url);
      notify(`Product image uploaded (${res.mode}).`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const parsedPrice = priceInput.trim() === '' ? null : Number(priceInput);
    const isConfigured = parsedPrice !== null && !Number.isNaN(parsedPrice) && parsedPrice > 0;

    try {
      await setDoc(
        doc(db, 'products', editingProduct.id),
        {
          id: editingProduct.id,
          brand: editingProduct.brand,
          categoryId: editingProduct.categoryId,
          categoryName: editingProduct.categoryName,
          name: editingProduct.name,
          slug: editingProduct.slug,
          summary: editingProduct.summary,
          description: editingProduct.description,
          imageUrl: imageUrlInput.trim(),
          basePriceNgn: isConfigured ? parsedPrice : null,
          pricingConfigured: isConfigured,
          minOrderQty: Math.max(1, moqInput),
          leadTimeDays: Math.max(1, leadDaysInput),
          materials: editingProduct.materials,
          sizes: editingProduct.sizes,
          finishes: editingProduct.finishes,
          active: editingProduct.active,
          featured: Boolean(editingProduct.featured),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch((err) => handleFirestoreError(err, OperationType.WRITE, `products/${editingProduct.id}`));

      notify(`${editingProduct.name} updated.`, 'success');
      setEditingProduct(null);
    } catch {
      // handled
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cat = CATEGORIES.find((c) => c.id === newProdCat) || CATEGORIES[0];
    const id = `${newProdBrand === 'crafted' ? 'crf' : 'ave'}-${Date.now()}`;
    const parsedPrice = newProdPrice.trim() === '' ? null : Number(newProdPrice);
    const isConfigured = parsedPrice !== null && !Number.isNaN(parsedPrice) && parsedPrice > 0;

    try {
      await setDoc(doc(db, 'products', id), {
        id,
        brand: newProdBrand,
        categoryId: cat.id,
        categoryName: cat.name,
        name: newProdName.trim(),
        slug: newProdName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        summary: newProdSummary.trim(),
        description: newProdSummary.trim(),
        imageUrl: '',
        basePriceNgn: isConfigured ? parsedPrice : null,
        pricingConfigured: isConfigured,
        minOrderQty: Math.max(1, newProdMoq),
        leadTimeDays: 5,
        materials: ['Standard Production Stock'],
        sizes: ['Standard Format'],
        finishes: ['Matte Finish'],
        active: true,
        featured: false,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `products/${id}`));

      notify('Product added to unified catalog.', 'success');
      setShowNewProduct(false);
      setNewProdName('');
      setNewProdSummary('');
      setNewProdPrice('');
    } catch {
      // handled
    }
  };

  const handleUpdateOrderStage = async (orderId: string, stage: ProductionStage) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        productionStage: stage,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`));
      notify(`Order updated to ${stage.replace(/_/g, ' ')}.`, 'success');
    } catch {
      // handled
    }
  };

  const handleMarkOrderPaid = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        paymentStatus: 'paid',
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`));
      notify('Order marked as paid.', 'success');
    } catch {
      // handled
    }
  };

  const handleSaveQuotePricing = async (quote: Quotation, status: Quotation['status']) => {
    const rawAmt = quoteAmounts[quote.id];
    const parsedAmt = rawAmt !== undefined && rawAmt.trim() !== '' ? Number(rawAmt) : quote.quotedAmountNgn || null;
    const notes = quoteNotes[quote.id] ?? quote.adminNotes ?? '';
    try {
      await updateDoc(doc(db, 'quotes', quote.id), {
        quotedAmountNgn: parsedAmt,
        adminNotes: notes,
        status,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `quotes/${quote.id}`));
      notify(`Quote ${quote.quoteNumber} updated.`, 'success');
    } catch {
      // handled
    }
  };

  const handleUpdateRecurring = async (plan: RecurringSupplyPlan, status: RecurringSupplyPlan['status']) => {
    try {
      await updateDoc(doc(db, 'recurringPlans', plan.id), {
        status,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `recurringPlans/${plan.id}`));
      notify(`Recurring supply plan marked ${status}.`, 'success');
    } catch {
      // handled
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = staffUid.trim().replace(/[^a-zA-Z0-9_-]/g, '') || `staff-${Date.now()}`;
    try {
      await setDoc(doc(db, 'admins', id), {
        uid: id,
        email: staffEmail.trim(),
        name: staffName.trim(),
        role: staffRole,
        permissions: [staffRole],
        active: true,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.WRITE, `admins/${id}`));
      notify('Staff role saved.', 'success');
      setStaffUid('');
      setStaffEmail('');
      setStaffName('');
    } catch {
      // handled
    }
  };

  const handleSaveCompanyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'siteSettings', 'companyProfile'), {
        mission: missionDraft.trim(),
        vision: visionDraft.trim(),
        coreValues: valuesDraft.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 20),
        industriesServed: industriesDraft.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 20),
        corporateClients: clientsDraft.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 50),
        contactEmail: emailDraft.trim(),
        contactPhone: phoneDraft.trim(),
        officeAddress: addressDraft.trim(),
        businessHours: companyProfile.businessHours || 'Monday – Friday · 8:30 AM – 5:30 PM WAT',
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.WRITE, 'siteSettings/companyProfile'));
      notify('Company profile saved across storefront.', 'success');
    } catch {
      // handled
    }
  };

  const renderOrdersList = (list: Order[], title: string) => (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-semibold text-[#14111A]">{title} ({list.length})</h2>
      {list.length === 0 ? (
        <div className="bg-white border border-[#E6DDF2] rounded-2xl p-10 text-center text-sm text-slate-500">
          No orders in this view yet.
        </div>
      ) : (
        list.map((order) => (
          <div key={order.id} className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-bold text-[#14111A]">{order.orderNumber}</span>
                  <span>·</span>
                  <span>{order.customerName} ({order.customerEmail})</span>
                  <span>·</span>
                  <span className="uppercase font-semibold text-[#3B0A6E]">
                    {order.brandsIncluded.map((b) => (b === 'crafted' ? '1704 Crafted' : '1704 Avenue')).join(' + ')}
                  </span>
                </div>
                <p className="font-mono tabular-nums text-sm font-semibold text-[#14111A] mt-1">
                  {order.subtotalNgn > 0 ? formatNgn(order.subtotalNgn) : 'Quote Pricing Pending'} ·{' '}
                  <span className="font-sans capitalize text-slate-600">{order.paymentStatus.replace('_', ' ')}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={order.productionStage}
                  onChange={(e) => handleUpdateOrderStage(order.id, e.target.value as ProductionStage)}
                  className="px-3 py-1.5 text-xs font-medium border border-[#E6DDF2] rounded-lg bg-[#FAF9FC]"
                >
                  {PRODUCTION_STAGES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>

                {order.paymentStatus !== 'paid' && (
                  <button
                    type="button"
                    onClick={() => handleMarkOrderPaid(order.id)}
                    className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Mark Paid
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setInvoiceOrder(order)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#E6DDF2] text-xs font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#3B0A6E]" /> Invoice
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2]">
                  <p className="font-semibold text-[#14111A]">
                    [{item.brand === 'crafted' ? 'Crafted' : 'Avenue'}] {item.productName} × {item.quantity}
                  </p>
                  <p className="text-slate-600">
                    {item.selectedMaterial} · {item.selectedSize} · {item.selectedFinish}
                  </p>
                  {item.artworkFilename && (
                    <p className="text-[#3B0A6E] font-medium mt-1">Artwork: {item.artworkFilename}</p>
                  )}
                  {item.needsDesignAssistance && (
                    <p className="text-amber-700 font-medium mt-0.5">Design assistance requested</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );

  const maxBar = Math.max(metrics.avenueRev, metrics.craftedRev, 1);

  return (
    <div className="bg-[#FAF9FC] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="bg-[#14111A] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#C6A253] font-semibold">
              Central Administration Console
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
              1704 Avenue &amp; 1704 Crafted Operations
            </h1>
          </div>
          <button
            type="button"
            onClick={seedCatalogToFirestore}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg hover:bg-[#4E1191] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Database className="w-4 h-4" /> Sync Catalog to Firestore
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {(
            [
              { id: 'overview', label: 'Overview & Sales' },
              { id: 'orders-avenue', label: `1704 Avenue Orders (${avenueOrders.length})` },
              { id: 'orders-crafted', label: `1704 Crafted Orders (${craftedOrders.length})` },
              { id: 'orders-all', label: `All Orders (${orders.length})` },
              { id: 'catalog', label: `Products & Pricing (${products.length})` },
              { id: 'artwork', label: 'Artwork Files' },
              { id: 'quotes', label: `Quotations (${quotes.length})` },
              { id: 'recurring', label: `Recurring Supply (${recurringPlans.length})` },
              { id: 'customers', label: `Customers & Inquiries` },
              { id: 'staff', label: 'Staff Roles' },
              { id: 'settings', label: 'Company Profile & APIs' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#3B0A6E] text-white'
                  : 'bg-white border border-[#E6DDF2] text-slate-700 hover:border-[#3B0A6E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-1">
                <span className="text-xs text-slate-500">Verified Revenue (NGN)</span>
                <p className="font-mono tabular-nums text-2xl font-bold text-[#14111A]">
                  {formatNgn(metrics.totalRevenue)}
                </p>
              </div>
              <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-1">
                <span className="text-xs text-slate-500">Unified Orders</span>
                <p className="font-mono tabular-nums text-2xl font-bold text-[#14111A]">{orders.length}</p>
              </div>
              <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-1">
                <span className="text-xs text-slate-500">Open Quotations</span>
                <p className="font-mono tabular-nums text-2xl font-bold text-[#14111A]">
                  {quotes.filter((q) => q.status === 'submitted' || q.status === 'reviewing').length}
                </p>
              </div>
              <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-1">
                <span className="text-xs text-slate-500">Configured SKUs</span>
                <p className="font-mono tabular-nums text-2xl font-bold text-[#14111A]">
                  {metrics.pricedCount} / {products.length}
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#3B0A6E]" />
                <h2 className="font-display text-xl font-semibold text-[#14111A]">
                  Revenue Split: 1704 Avenue vs 1704 Crafted
                </h2>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span>1704 Avenue</span>
                    <span className="font-mono tabular-nums">{formatNgn(metrics.avenueRev)}</span>
                  </div>
                  <div className="h-3 rounded-full bg-[#F3EDF9] overflow-hidden">
                    <div
                      className="h-full bg-[#3B0A6E] rounded-full"
                      style={{ width: `${Math.round((metrics.avenueRev / maxBar) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span>1704 Crafted</span>
                    <span className="font-mono tabular-nums">{formatNgn(metrics.craftedRev)}</span>
                  </div>
                  <div className="h-3 rounded-full bg-amber-50 overflow-hidden">
                    <div
                      className="h-full bg-[#C6A253] rounded-full"
                      style={{ width: `${Math.round((metrics.craftedRev / maxBar) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'orders-avenue' && renderOrdersList(avenueOrders, '1704 Avenue Orders')}
        {tab === 'orders-crafted' && renderOrdersList(craftedOrders, '1704 Crafted Orders')}
        {tab === 'orders-all' && renderOrdersList(orders, 'Unified Orders (Both Brands)')}

        {/* CATALOG & PRICING */}
        {tab === 'catalog' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#14111A]">
                  Products &amp; Configurable Pricing
                </h2>
                <p className="text-xs text-slate-600">
                  Set unit prices in NGN (₦) to enable instant Paystack &amp; Flutterwave checkout, or leave blank for custom quotes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewProduct((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            {showNewProduct && (
              <form
                onSubmit={handleCreateProduct}
                className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-sm font-semibold text-[#14111A]">Create New Catalog Item</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <select
                    value={newProdBrand}
                    onChange={(e) => {
                      const b = e.target.value as BrandId;
                      setNewProdBrand(b);
                      const first = CATEGORIES.find((c) => c.brand === b);
                      if (first) setNewProdCat(first.id);
                    }}
                    className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg bg-white"
                  >
                    <option value="avenue">1704 Avenue</option>
                    <option value="crafted">1704 Crafted</option>
                  </select>
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value)}
                    className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg bg-white"
                  >
                    {CATEGORIES.filter((c) => c.brand === newProdBrand).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Product Name"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Short Summary"
                    value={newProdSummary}
                    onChange={(e) => setNewProdSummary(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Unit Price NGN (optional)"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="MOQ"
                      value={newProdMoq}
                      onChange={(e) => setNewProdMoq(Number(e.target.value) || 1)}
                      className="w-20 px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save New Product
                </button>
              </form>
            )}

            {editingProduct && (
              <form
                onSubmit={handleSaveProductEdit}
                className="bg-white border-2 border-[#3B0A6E] rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[#14111A]">
                    Configure: {editingProduct.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Unit Price (NGN) — leave blank for Custom Quote
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder="Unconfigured (Quote Only)"
                      className="w-full px-3 py-2 text-sm font-mono border border-[#E6DDF2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum Order Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={moqInput}
                      onChange={(e) => setMoqInput(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 text-sm font-mono border border-[#E6DDF2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Lead Time (Days)</label>
                    <input
                      type="number"
                      min={1}
                      value={leadDaysInput}
                      onChange={(e) => setLeadDaysInput(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 text-sm font-mono border border-[#E6DDF2] rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Product Image URL</label>
                    <input
                      type="text"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                    />
                  </div>
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-dashed border-[#3B0A6E] rounded-lg text-xs font-semibold text-[#3B0A6E] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImg ? 'Uploading...' : 'Upload Product Photo via Cloudinary'}
                    <input type="file" accept="image/*" onChange={handleProductImageUpload} className="sr-only" />
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save Pricing &amp; Settings
                </button>
              </form>
            )}

            <div className="bg-white border border-[#E6DDF2] rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9FC] border-b border-[#E6DDF2] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3 px-4">Brand</th>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">MOQ</th>
                    <th className="py-3 px-4 text-right">Configured Unit Price</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#FAF9FC]">
                      <td className="py-3 px-4 font-semibold">
                        <span className={prod.brand === 'crafted' ? 'text-[#8C6D23]' : 'text-[#3B0A6E]'}>
                          {prod.brand === 'crafted' ? '1704 Crafted' : '1704 Avenue'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-[#14111A]">{prod.name}</td>
                      <td className="py-3 px-4 text-slate-600">{prod.categoryName}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{prod.minOrderQty}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {prod.pricingConfigured && typeof prod.basePriceNgn === 'number'
                          ? formatNgn(prod.basePriceNgn)
                          : 'Quote Only'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openProductEditor(prod)}
                          className="px-3 py-1 bg-[#F3EDF9] text-[#3B0A6E] font-semibold rounded hover:bg-[#E6DDF2] cursor-pointer"
                        >
                          Configure
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ARTWORK FILES */}
        {tab === 'artwork' && (
          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileImage className="w-5 h-5 text-[#3B0A6E]" />
              <h2 className="font-display text-2xl font-semibold text-[#14111A]">
                Artwork &amp; Design Assistance Queue
              </h2>
            </div>

            <div className="space-y-3">
              {orders.flatMap((o) =>
                o.items
                  .filter((i) => i.artworkFilename || i.needsDesignAssistance)
                  .map((i, idx) => (
                    <div key={`${o.id}-${idx}`} className="p-4 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex flex-wrap justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-[#14111A]">
                          Order {o.orderNumber} · {i.productName}
                        </p>
                        <p className="text-slate-600">
                          {i.artworkFilename ? `File: ${i.artworkFilename}` : 'No file uploaded — design assistance brief'}
                        </p>
                      </div>
                      <span className="font-mono text-slate-500">{o.customerEmail}</span>
                    </div>
                  ))
              )}

              {quotes
                .filter((q) => q.artworkFilename || q.needsDesignAssistance)
                .map((q) => (
                  <div key={q.id} className="p-4 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex flex-wrap justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#14111A]">
                        Quote {q.quoteNumber} · {q.organizationName}
                      </p>
                      <p className="text-slate-600">
                        {q.artworkFilename ? `File: ${q.artworkFilename}` : 'Studio design assistance requested'}
                      </p>
                    </div>
                    <span className="font-mono text-slate-500">{q.contactEmail}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* QUOTATIONS */}
        {tab === 'quotes' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#14111A]">
              Corporate &amp; Custom Quotations ({quotes.length})
            </h2>
            {quotes.map((q) => (
              <div key={q.id} className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#3B0A6E]">{q.quoteNumber}</span>
                    <span className="mx-2 text-slate-300">·</span>
                    <span className="text-xs capitalize font-semibold">{q.status}</span>
                    <h3 className="text-base font-semibold text-[#14111A] mt-0.5">
                      {q.organizationName} — {q.contactName}
                    </h3>
                    <p className="text-xs text-slate-500">{q.contactEmail} {q.contactPhone ? `· ${q.contactPhone}` : ''}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-700">{q.itemsSummary}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                  <input
                    type="number"
                    placeholder="Quoted Amount (NGN)"
                    value={quoteAmounts[q.id] ?? (q.quotedAmountNgn ? String(q.quotedAmountNgn) : '')}
                    onChange={(e) => setQuoteAmounts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    className="px-3 py-2 text-xs font-mono border border-[#E6DDF2] rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Notes / Turnaround terms"
                    value={quoteNotes[q.id] ?? q.adminNotes ?? ''}
                    onChange={(e) => setQuoteNotes((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveQuotePricing(q, 'priced')}
                      className="flex-1 px-3 py-2 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Send Priced Quote
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* RECURRING SUPPLY */}
        {tab === 'recurring' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#14111A]">
              Recurring Print Supply Management ({recurringPlans.length})
            </h2>
            {recurringPlans.map((plan) => (
              <div key={plan.id} className="bg-white border border-[#E6DDF2] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#3B0A6E] uppercase">
                    <Repeat className="w-3.5 h-3.5" />
                    <span>{plan.frequency}</span>
                    <span>·</span>
                    <span>{plan.status}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#14111A]">{plan.companyName}</h3>
                  <p className="text-xs text-slate-600">{plan.itemsDescription}</p>
                  <p className="text-xs text-slate-500">
                    Next Renewal: {plan.nextRenewalDate} · Reminder: {plan.reminderDaysBefore || 7} days prior
                  </p>
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleUpdateRecurring(plan, 'active')}
                    className="px-3.5 py-2 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Activate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateRecurring(plan, 'paused')}
                    className="px-3.5 py-2 border border-[#E6DDF2] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Pause
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CUSTOMERS & INQUIRIES */}
        {tab === 'customers' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#3B0A6E]" />
                <h2 className="font-display text-xl font-semibold text-[#14111A]">
                  Registered Customers ({customers.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {customers.map((c) => (
                  <div key={c.uid} className="py-3">
                    <p className="font-semibold text-[#14111A]">{c.displayName}</p>
                    <p className="text-slate-600">{c.email} {c.companyName ? `· ${c.companyName}` : ''}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#14111A]">
                Contact Desk Inquiries ({inquiries.length})
              </h2>
              <div className="space-y-3 text-xs">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-3.5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] space-y-1">
                    <p className="font-semibold text-[#14111A]">{inq.subject}</p>
                    <p className="text-slate-500">{inq.name} · {inq.email}</p>
                    <p className="text-slate-700 pt-1">{inq.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STAFF ROLES */}
        {tab === 'staff' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={handleAddStaff} className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#14111A]">Assign Staff Role</h2>
              <p className="text-xs text-slate-600">
                Add a staff member&apos;s Firebase User UID and email to grant centralized management access across 1704 Avenue and 1704 Crafted.
              </p>
              <input
                type="text"
                required
                placeholder="Firebase User UID"
                value={staffUid}
                onChange={(e) => setStaffUid(e.target.value)}
                className="w-full px-3.5 py-2 text-xs font-mono border border-[#E6DDF2] rounded-lg"
              />
              <input
                type="text"
                required
                placeholder="Staff Full Name"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-[#E6DDF2] rounded-lg"
              />
              <input
                type="email"
                required
                placeholder="Staff Email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-[#E6DDF2] rounded-lg"
              />
              <select
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value as AdminMember['role'])}
                className="w-full px-3.5 py-2 text-xs border border-[#E6DDF2] rounded-lg bg-white"
              >
                <option value="super_admin">Super Admin (Full Access)</option>
                <option value="production_manager">Production Manager</option>
                <option value="sales_quotes">Sales &amp; Quotations</option>
                <option value="catalog_editor">Catalog &amp; Pricing Editor</option>
              </select>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Save Staff Permission
              </button>
            </form>

            <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#14111A]">Active Administrators</h2>
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F3EDF9] border border-[#E6DDF2]">
                  <p className="font-semibold text-[#3B0A6E]">Primary Owner</p>
                  <p className="text-[#14111A]">usitakatelvin@gmail.com · super_admin</p>
                </div>
                {admins.map((a) => (
                  <div key={a.id} className="p-3.5 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2]">
                    <p className="font-semibold text-[#14111A]">{a.name}</p>
                    <p className="text-slate-600">{a.email} · {a.role}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* COMPANY PROFILE & INTEGRATIONS */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveCompanyProfile}
              className="lg:col-span-7 bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#3B0A6E]" />
                <h2 className="font-display text-xl font-semibold text-[#14111A]">
                  Company Profile Content
                </h2>
              </div>
              <p className="text-xs text-slate-600">
                Paste your official Mission, Vision, Core Values, Corporate Clients, and Contact Details from your company profile document.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mission Statement</label>
                <textarea
                  rows={2}
                  value={missionDraft}
                  onChange={(e) => setMissionDraft(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vision Statement</label>
                <textarea
                  rows={2}
                  value={visionDraft}
                  onChange={(e) => setVisionDraft(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Core Values (one per line)</label>
                  <textarea
                    rows={4}
                    value={valuesDraft}
                    onChange={(e) => setValuesDraft(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Industries Served (one per line)</label>
                  <textarea
                    rows={4}
                    value={industriesDraft}
                    onChange={(e) => setIndustriesDraft(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Verified Corporate Clients (one per line)</label>
                <textarea
                  rows={3}
                  value={clientsDraft}
                  onChange={(e) => setClientsDraft(e.target.value)}
                  placeholder="Enter verified client names..."
                  className="w-full px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="email"
                  placeholder="Official Email"
                  value={emailDraft}
                  onChange={(e) => setEmailDraft(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                />
                <input
                  type="tel"
                  placeholder="Official Phone"
                  value={phoneDraft}
                  onChange={(e) => setPhoneDraft(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Studio Address"
                  value={addressDraft}
                  onChange={(e) => setAddressDraft(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#E6DDF2] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Save Company Profile
              </button>
            </form>

            <div className="lg:col-span-5 bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#14111A]">
                Gateway &amp; Storage Integration Readiness
              </h2>
              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#14111A]">Paystack (NGN)</p>
                    <p className="text-slate-500">Server-side init, verification &amp; HMAC-SHA512 webhook</p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#3B0A6E]">
                    <CheckCircle2 className="w-4 h-4" />
                    {integrations.paystack.configured ? 'Live' : 'Demo Ready'}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#14111A]">Flutterwave (NGN)</p>
                    <p className="text-slate-500">Server-side checkout, verification &amp; verif-hash webhook</p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#3B0A6E]">
                    <CheckCircle2 className="w-4 h-4" />
                    {integrations.flutterwave.configured ? 'Live' : 'Demo Ready'}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#14111A]">Cloudinary Asset Uploads</p>
                    <p className="text-slate-500">Signed upload endpoint for product photos &amp; print artwork</p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#3B0A6E]">
                    <CheckCircle2 className="w-4 h-4" />
                    {integrations.cloudinary.configured ? 'Live' : 'Metadata Ready'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
