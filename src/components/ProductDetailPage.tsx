import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, FileUp, Layers, Loader2, Palette, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { uploadAssetToCloudinary } from '../lib/cloudinary';
import { ProductVisual } from './ProductVisual';

export const ProductDetailPage: React.FC = () => {
  const { selectedProduct, navigate, addToCart, notify } = useStore();

  const [quantity, setQuantity] = useState<number>(50);
  const [selectedMaterial, setSelectedMaterial] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedFinish, setSelectedFinish] = useState<string>('');
  const [needsDesignAssistance, setNeedsDesignAssistance] = useState<boolean>(false);
  const [customNotes, setCustomNotes] = useState<string>('');
  const [artworkUrl, setArtworkUrl] = useState<string>('');
  const [artworkFilename, setArtworkFilename] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);

  useEffect(() => {
    if (!selectedProduct) return;
    setQuantity(selectedProduct.minOrderQty || 1);
    setSelectedMaterial(selectedProduct.materials[0] || 'Standard Production Stock');
    setSelectedSize(selectedProduct.sizes[0] || 'Standard Size');
    setSelectedFinish(selectedProduct.finishes[0] || 'Standard Finish');
    setNeedsDesignAssistance(false);
    setCustomNotes('');
    setArtworkUrl('');
    setArtworkFilename('');
  }, [selectedProduct]);

  if (!selectedProduct) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="font-display text-2xl font-semibold text-[#14111A]">Select a product to configure</p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="px-5 py-2.5 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg cursor-pointer"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const isCrafted = selectedProduct.brand === 'crafted';

  const formatNgn = (amount: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadAssetToCloudinary(file, `1704-avenue/${selectedProduct.brand}/artwork`);
      setArtworkUrl(result.url);
      setArtworkFilename(result.filename);
      notify(
        result.mode === 'cloudinary'
          ? `Artwork uploaded to Cloudinary: ${result.filename}`
          : `Artwork attached: ${result.filename}`,
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Artwork upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAddToCart = () => {
    const safeQty = Math.max(selectedProduct.minOrderQty, quantity);
    addToCart({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      brand: selectedProduct.brand,
      categoryName: selectedProduct.categoryName,
      imageUrl: selectedProduct.imageUrl,
      visualVariant: selectedProduct.visualVariant,
      quantity: safeQty,
      unitPriceNgn: selectedProduct.basePriceNgn,
      pricingConfigured: selectedProduct.pricingConfigured,
      selectedMaterial,
      selectedSize,
      selectedFinish,
      artworkUrl: artworkUrl || undefined,
      artworkFilename: artworkFilename || undefined,
      needsDesignAssistance,
      customNotes: customNotes.trim() || undefined,
    });
  };

  const unitPrice = selectedProduct.basePriceNgn;
  const isPriced = selectedProduct.pricingConfigured && typeof unitPrice === 'number';

  return (
    <div className={isCrafted ? 'bg-[#0F0E11] text-[#FAF8F3] min-h-screen' : 'bg-[#FAF9FC] text-[#14111A] min-h-screen'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
        <button
          type="button"
          onClick={() => navigate(isCrafted ? 'crafted' : 'printing-branding')}
          className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
            isCrafted ? 'text-[#C6A253] hover:text-white' : 'text-[#3B0A6E] hover:text-[#14111A]'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {isCrafted ? '1704 Crafted' : '1704 Avenue'}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Gallery & Specs */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-6">
            <div
              className={`aspect-[4/3] rounded-2xl overflow-hidden border ${
                isCrafted ? 'border-[#C6A253]/35 bg-[#17151B]' : 'border-[#E6DDF2] bg-white'
              }`}
            >
              <ProductVisual
                imageUrl={selectedProduct.imageUrl}
                brand={selectedProduct.brand}
                name={selectedProduct.name}
                categoryName={selectedProduct.categoryName}
                visualVariant={selectedProduct.visualVariant}
              />
            </div>

            <div
              className={`p-6 rounded-2xl border space-y-3 ${
                isCrafted ? 'bg-[#17151B] border-white/10' : 'bg-white border-[#E6DDF2]'
              }`}
            >
              <h2 className="text-sm font-semibold uppercase tracking-wider opacity-75">
                Production Specifications
              </h2>
              <p className={`text-sm leading-relaxed ${isCrafted ? 'text-zinc-300' : 'text-slate-600'}`}>
                {selectedProduct.description}
              </p>
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-current/10 text-xs">
                <div>
                  <span className="opacity-60 block">Minimum Order</span>
                  <span className="font-mono tabular-nums font-semibold mt-0.5 block">
                    {selectedProduct.minOrderQty} units
                  </span>
                </div>
                <div>
                  <span className="opacity-60 block">Standard Turnaround</span>
                  <span className="font-mono tabular-nums font-semibold mt-0.5 block">
                    {selectedProduct.leadTimeDays} business days
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase & Customization Module */}
          <div
            className={`lg:col-span-6 p-6 sm:p-8 rounded-2xl border space-y-6 ${
              isCrafted ? 'bg-[#17151B] border-white/10' : 'bg-white border-[#E6DDF2]'
            }`}
          >
            <div className="space-y-2 border-b pb-5 border-current/10">
              <div
                className={`flex items-center gap-2 text-xs uppercase tracking-[0.14em] font-semibold ${
                  isCrafted ? 'text-[#C6A253]' : 'text-[#3B0A6E]'
                }`}
              >
                <span>{isCrafted ? '1704 Crafted' : '1704 Avenue'}</span>
                <span aria-hidden="true">·</span>
                <span className={isCrafted ? 'text-zinc-400' : 'text-slate-500'}>
                  {selectedProduct.categoryName}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                {selectedProduct.name}
              </h1>

              <div className="pt-2">
                {isPriced ? (
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono tabular-nums text-2xl font-bold">
                      {formatNgn(unitPrice * Math.max(selectedProduct.minOrderQty, quantity))}
                    </span>
                    <span className={`text-xs font-mono tabular-nums ${isCrafted ? 'text-zinc-400' : 'text-slate-500'}`}>
                      ({formatNgn(unitPrice)} / unit)
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className={`text-base font-semibold ${isCrafted ? 'text-[#C6A253]' : 'text-[#3B0A6E]'}`}>
                      Custom Quote · Price Configured by Admin
                    </p>
                    <p className={`text-xs ${isCrafted ? 'text-zinc-400' : 'text-slate-500'}`}>
                      Add to your unified bag or request a quotation below—pricing is tailored to your exact specifications.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                Quantity (Min. {selectedProduct.minOrderQty})
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 5, 10].map((mult) => {
                  const preset = selectedProduct.minOrderQty * mult;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuantity(preset)}
                      className={`px-3.5 py-2 text-xs font-mono tabular-nums font-semibold rounded-lg border transition-colors cursor-pointer ${
                        quantity === preset
                          ? isCrafted
                            ? 'bg-[#C6A253] text-[#0F0E11] border-[#C6A253]'
                            : 'bg-[#3B0A6E] text-white border-[#3B0A6E]'
                          : isCrafted
                            ? 'border-white/15 text-zinc-300 hover:border-white/40'
                            : 'border-[#E6DDF2] text-slate-700 hover:border-[#3B0A6E]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
                <input
                  type="number"
                  min={selectedProduct.minOrderQty}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(selectedProduct.minOrderQty, Number(e.target.value) || selectedProduct.minOrderQty))}
                  className={`w-28 px-3 py-2 text-sm font-mono tabular-nums rounded-lg border focus:outline-none focus:ring-2 ${
                    isCrafted
                      ? 'bg-[#0F0E11] border-white/15 text-[#FAF8F3] focus:ring-[#C6A253]'
                      : 'bg-[#FAF9FC] border-[#E6DDF2] text-[#14111A] focus:ring-[#3B0A6E]'
                  }`}
                />
              </div>
            </div>

            {/* Material */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                Material / Stock
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedProduct.materials.map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => setSelectedMaterial(mat)}
                    className={`px-3.5 py-2.5 text-left text-xs font-medium rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      selectedMaterial === mat
                        ? isCrafted
                          ? 'bg-[#C6A253]/15 border-[#C6A253] text-[#FAF8F3]'
                          : 'bg-[#F3EDF9] border-[#3B0A6E] text-[#3B0A6E]'
                        : isCrafted
                          ? 'border-white/10 text-zinc-300 hover:border-white/30'
                          : 'border-[#E6DDF2] text-slate-700 hover:border-[#3B0A6E]/50'
                    }`}
                  >
                    <span>{mat}</span>
                    {selectedMaterial === mat && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                Dimensions / Format
              </label>
              <div className="flex flex-wrap gap-2">
                {selectedProduct.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? isCrafted
                          ? 'bg-[#C6A253]/15 border-[#C6A253] text-[#FAF8F3]'
                          : 'bg-[#F3EDF9] border-[#3B0A6E] text-[#3B0A6E]'
                        : isCrafted
                          ? 'border-white/10 text-zinc-300 hover:border-white/30'
                          : 'border-[#E6DDF2] text-slate-700 hover:border-[#3B0A6E]/50'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Finish */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                Finishing &amp; Craftsmanship
              </label>
              <div className="flex flex-wrap gap-2">
                {selectedProduct.finishes.map((fin) => (
                  <button
                    key={fin}
                    type="button"
                    onClick={() => setSelectedFinish(fin)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      selectedFinish === fin
                        ? isCrafted
                          ? 'bg-[#C6A253]/15 border-[#C6A253] text-[#FAF8F3]'
                          : 'bg-[#F3EDF9] border-[#3B0A6E] text-[#3B0A6E]'
                        : isCrafted
                          ? 'border-white/10 text-zinc-300 hover:border-white/30'
                          : 'border-[#E6DDF2] text-slate-700 hover:border-[#3B0A6E]/50'
                    }`}
                  >
                    {fin}
                  </button>
                ))}
              </div>
            </div>

            {/* Artwork Upload & Design Assistance */}
            <div className="space-y-3 pt-2 border-t border-current/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  Artwork &amp; Design Files
                </span>
                <span className="text-[11px] opacity-60">PDF, AI, PNG, JPG, SVG (max 15MB)</span>
              </div>

              <label
                className={`flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed cursor-pointer transition-colors ${
                  isCrafted
                    ? 'border-white/25 hover:border-[#C6A253] bg-[#0F0E11]'
                    : 'border-[#C9B6E4] hover:border-[#3B0A6E] bg-[#FAF9FC]'
                }`}
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileUp className="w-4 h-4" />
                )}
                <span className="text-xs font-medium">
                  {uploading
                    ? 'Uploading artwork...'
                    : artworkFilename
                      ? `Uploaded: ${artworkFilename}`
                      : 'Upload Print Artwork or Reference Design'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.ai,.eps,.png,.jpg,.jpeg,.svg"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              <label className="flex items-start gap-3 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={needsDesignAssistance}
                  onChange={(e) => setNeedsDesignAssistance(e.target.checked)}
                  className="mt-0.5 rounded accent-[#3B0A6E]"
                />
                <span className="text-xs leading-relaxed">
                  <strong className="font-semibold flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5" /> Request Professional Design Assistance
                  </strong>
                  <span className="opacity-70 block mt-0.5">
                    Have our studio team prepare print-ready layouts, typography, or custom crests from your brief.
                  </span>
                </span>
              </label>

              <textarea
                rows={3}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Add custom branding notes, foil color preferences, numbering sequence, or delivery instructions..."
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 ${
                  isCrafted
                    ? 'bg-[#0F0E11] border-white/15 text-[#FAF8F3] placeholder:text-zinc-500 focus:ring-[#C6A253]'
                    : 'bg-[#FAF9FC] border-[#E6DDF2] text-[#14111A] placeholder:text-slate-400 focus:ring-[#3B0A6E]'
                }`}
              />
            </div>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  isCrafted
                    ? 'bg-[#C6A253] text-[#0F0E11] hover:bg-[#D4B36A]'
                    : 'bg-[#3B0A6E] text-white hover:bg-[#27054B]'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Unified Bag
              </button>

              <button
                type="button"
                onClick={() => navigate('corporate')}
                className={`inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isCrafted
                    ? 'border-white/20 text-[#FAF8F3] hover:border-[#C6A253]'
                    : 'border-[#E6DDF2] text-[#14111A] hover:bg-[#FAF9FC]'
                }`}
              >
                <Layers className="w-4 h-4" />
                Request Custom Quote
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
