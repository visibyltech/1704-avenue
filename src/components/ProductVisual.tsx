import React, { useState } from 'react';
import type { BrandId, Product } from '../types';

interface ProductVisualProps {
  imageUrl?: string;
  brand: BrandId;
  name: string;
  categoryName: string;
  visualVariant?: Product['visualVariant'];
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  brand,
  name,
  categoryName,
  visualVariant = 'corporate',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const isCrafted = brand === 'crafted';

  // Real product photography fallbacks for products without an uploaded image.
  // These are illustrative product photos, not claimed as 1704 customer work.
  const categoryPhoto: Record<string, string> = {
    'Corporate Branding': 'https://www.printshop.co.ke/_next/image/?q=75&url=https%3A%2F%2Fapp.printshop.ke%2Fwp-content%2Fuploads%2F2021%2F09%2Fnametags-printing-in-kenya-name-tags-lanyards-branding-nairobi-nametags-for-events-kenya-printshopke.jpg&w=1200',
    'Banners & Large Format': 'https://www.tutkit.com/storage/media/blog/03mar/2024/Roll-ups_wie_erstellst_du_die_beliebten_bebanner.jpg',
    'Corporate Gifts': 'https://cdn.shopify.com/s/files/1/0742/4324/4310/files/corporate-welcome-kit_jpg.png?v=1771741938',
    'Product Packaging': 'https://grembox.pl/data/include/cms/cms-sections/nadruk.jpg',
    'Food Packaging': 'https://irp.cdn-website.com/b06df3bf/dms3rep/multi/custom-food-packaging-uae.png',
    'Invitations': 'https://i.etsystatic.com/18410357/r/il/9a9b07/3883527077/il_500x500.3883527077_5iey.jpg',
    'Access Control': 'https://hazken.com/assets/images/bg/lanyard-print.jpg',
    'Stationery': 'https://images.zola.com/90a7fafc-65db-4cf9-af34-4f38f74b4371',
    'Packaging': 'https://uprint.id/img/1024/uploads/2025/08/image-200-6.jpg',
    'Souvenirs': 'https://ideaprint.pe/img/cms/ideaprint/home-b2b/tazas-tomatodos.jpg',
  };
  const fallbackImage = categoryPhoto[categoryName] || (isCrafted
    ? 'https://i.etsystatic.com/17115720/r/il/f8310e/6367780639/il_1080xN.6367780639_fk44.jpg'
    : 'https://mir-s3-cdn-cf.behance.net/project_modules/max_3840/41f2e9168066779.643451be2df38.jpg');

  if (!fallbackFailed) return (
    <img
      src={fallbackImage}
      alt={`${name} product photography`}
      referrerPolicy="no-referrer"
      onError={() => setFallbackFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );

  return (
    <div
      className={`w-full h-full flex flex-col justify-between p-6 select-none ${
        isCrafted
          ? 'bg-gradient-to-br from-[#141317] via-[#1C1A20] to-[#0B0A0D] text-[#FAF8F3]'
          : 'bg-gradient-to-br from-[#FAF8FD] via-[#F2EBF9] to-[#E9DDF5] text-[#14111A]'
      } ${className}`}
    >
      <div className="flex items-center justify-between text-[11px] tracking-[0.14em] uppercase opacity-75">
        <span>{isCrafted ? '1704 Crafted' : '1704 Avenue'}</span>
        <span>{categoryName}</span>
      </div>

      <div className="my-auto flex items-center justify-center py-4">
        {visualVariant === 'banner' && (
          <svg viewBox="0 0 140 120" className="w-32 h-28" fill="none">
            <rect x="44" y="10" width="52" height="90" rx="2" stroke="#3B0A6E" strokeWidth="2" fill="#FFFFFF" />
            <rect x="52" y="22" width="36" height="22" fill="#3B0A6E" fillOpacity="0.14" />
            <line x1="52" y1="54" x2="88" y2="54" stroke="#3B0A6E" strokeWidth="2" />
            <line x1="52" y1="64" x2="78" y2="64" stroke="#3B0A6E" strokeWidth="1.5" strokeOpacity="0.5" />
            <rect x="34" y="100" width="72" height="8" rx="3" fill="#3B0A6E" />
          </svg>
        )}

        {(visualVariant === 'corporate' || visualVariant === 'packaging' || visualVariant === 'food' || visualVariant === 'gift') && (
          <svg viewBox="0 0 140 120" className="w-32 h-28" fill="none">
            <rect x="28" y="24" width="66" height="80" rx="4" fill="#FFFFFF" stroke="#3B0A6E" strokeWidth="1.8" />
            <rect x="46" y="14" width="66" height="80" rx="4" fill="#F3EDF9" stroke="#3B0A6E" strokeWidth="1.8" />
            <rect x="58" y="28" width="42" height="10" rx="1.5" fill="#3B0A6E" />
            <line x1="58" y1="48" x2="100" y2="48" stroke="#3B0A6E" strokeWidth="1.5" strokeOpacity="0.45" />
            <line x1="58" y1="58" x2="92" y2="58" stroke="#3B0A6E" strokeWidth="1.5" strokeOpacity="0.45" />
            <line x1="58" y1="68" x2="84" y2="68" stroke="#3B0A6E" strokeWidth="1.5" strokeOpacity="0.3" />
          </svg>
        )}

        {(visualVariant === 'invitation' || visualVariant === 'stationery' || visualVariant === 'access' || visualVariant === 'asoebi' || visualVariant === 'souvenir') && (
          <svg viewBox="0 0 140 120" className="w-32 h-28" fill="none">
            <rect x="26" y="20" width="88" height="80" rx="3" fill="#1A181D" stroke="#C6A253" strokeWidth="1.6" />
            <rect x="34" y="28" width="72" height="64" rx="2" stroke="#C6A253" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx="70" cy="52" r="11" stroke="#C6A253" strokeWidth="1.5" />
            <path d="M64 52L69 57L77 48" stroke="#C6A253" strokeWidth="1.4" />
            <line x1="48" y1="74" x2="92" y2="74" stroke="#C6A253" strokeWidth="1.4" />
            <line x1="56" y1="82" x2="84" y2="82" stroke="#FAF8F3" strokeOpacity="0.4" strokeWidth="1" />
          </svg>
        )}
      </div>

      <div className="border-t pt-3 flex items-center justify-between text-xs opacity-75 border-current/15">
        <span className="truncate font-medium">{name}</span>
      </div>
    </div>
  );
};
