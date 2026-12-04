export type BrandId = 'avenue' | 'crafted';

export type NavSection =
  | 'home'
  | 'shop'
  | 'printing-branding'
  | 'crafted'
  | 'corporate'
  | 'about'
  | 'contact'
  | 'product'
  | 'checkout'
  | 'account'
  | 'admin';

export type ProductionStage =
  | 'order_received'
  | 'artwork_review'
  | 'prepress_proofing'
  | 'printing_finishing'
  | 'quality_check'
  | 'dispatched'
  | 'delivered';

export interface CategoryInfo {
  id: string;
  brand: BrandId;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  brand: BrandId;
  categoryId: string;
  categoryName: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  imageUrl?: string;
  visualVariant?: 'corporate' | 'banner' | 'gift' | 'packaging' | 'food' | 'invitation' | 'access' | 'stationery' | 'asoebi' | 'souvenir';
  basePriceNgn: number | null;
  pricingConfigured: boolean;
  minOrderQty: number;
  leadTimeDays: number;
  materials: string[];
  sizes: string[];
  finishes: string[];
  active: boolean;
  featured?: boolean;
  updatedAt?: unknown;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  brand: BrandId;
  categoryName: string;
  imageUrl?: string;
  visualVariant?: Product['visualVariant'];
  quantity: number;
  unitPriceNgn: number | null;
  pricingConfigured: boolean;
  selectedMaterial: string;
  selectedSize: string;
  selectedFinish: string;
  artworkUrl?: string;
  artworkFilename?: string;
  needsDesignAssistance: boolean;
  customNotes?: string;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  isDefault?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  companyName?: string;
  addresses?: Address[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItemRecord {
  productId: string;
  productName: string;
  brand: BrandId;
  quantity: number;
  unitPriceNgn: number | null;
  lineTotalNgn: number;
  selectedMaterial: string;
  selectedSize: string;
  selectedFinish: string;
  artworkUrl?: string;
  artworkFilename?: string;
  needsDesignAssistance: boolean;
  customNotes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerEmail: string;
  customerName: string;
  brandsIncluded: BrandId[];
  items: OrderItemRecord[];
  subtotalNgn: number;
  hasUnpricedItems: boolean;
  paymentProvider: 'paystack' | 'flutterwave' | 'quote_pending' | 'invoice';
  paymentReference?: string;
  paymentStatus: 'pending' | 'paid' | 'awaiting_pricing' | 'failed';
  productionStage: ProductionStage;
  shippingAddress?: Address;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  userId: string;
  brand: BrandId | 'both';
  organizationName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  industry?: string;
  itemsSummary: string;
  quantityEstimate?: number;
  needsDesignAssistance: boolean;
  artworkUrl?: string;
  artworkFilename?: string;
  quotedAmountNgn?: number | null;
  adminNotes?: string;
  status: 'submitted' | 'reviewing' | 'priced' | 'approved' | 'declined';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RecurringSupplyPlan {
  id: string;
  userId: string;
  companyName: string;
  contactEmail: string;
  brand: BrandId | 'both';
  frequency: 'weekly' | 'monthly' | 'quarterly';
  itemsDescription: string;
  estimatedQuantity?: number;
  nextRenewalDate: string;
  reminderDaysBefore?: number;
  status: 'requested' | 'active' | 'paused' | 'cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminMember {
  id: string;
  uid?: string;
  email: string;
  name: string;
  role: 'super_admin' | 'production_manager' | 'sales_quotes' | 'catalog_editor';
  permissions?: string[];
  active: boolean;
  updatedAt?: unknown;
}

export interface CompanyProfile {
  mission: string;
  vision: string;
  coreValues: string[];
  industriesServed: string[];
  corporateClients: string[];
  contactEmail?: string;
  contactPhone?: string;
  officeAddress?: string;
  businessHours?: string;
  updatedAt?: unknown;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'responded';
  createdAt?: unknown;
}

export interface IntegrationStatus {
  paystack: { configured: boolean; publicKey: string };
  flutterwave: { configured: boolean; publicKey: string };
  cloudinary: { configured: boolean; cloudName: string; uploadPreset: string };
}
