import React from 'react';
import { Printer, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types';

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  const { companyProfile } = useStore();

  if (!order) return null;

  const formatNgn = (amount: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E6DDF2] shadow-2xl p-6 sm:p-10 space-y-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#E6DDF2] pb-6">
          <div className="space-y-2">
            <img
              src="/assets/aistudio/1704-avenue-logo_e1a51a22.png"
              alt="1704 Avenue"
              className="h-9 w-auto object-contain"
            />
            <p className="text-xs text-slate-500">
              1704 Avenue &amp; 1704 Crafted Unified Invoice
            </p>
            {companyProfile.officeAddress && (
              <p className="text-xs text-slate-500">{companyProfile.officeAddress}</p>
            )}
            {(companyProfile.contactEmail || companyProfile.contactPhone) && (
              <p className="text-xs text-slate-500">
                {[companyProfile.contactEmail, companyProfile.contactPhone].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>

          <div className="text-right space-y-1">
            <div className="flex items-center justify-end gap-2 no-print mb-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#3B0A6E] text-white text-xs font-semibold rounded-lg hover:bg-[#27054B] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
                aria-label="Close invoice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Invoice</p>
            <p className="font-mono tabular-nums text-base font-bold text-[#14111A]">{order.orderNumber}</p>
            <p className="text-xs text-slate-500 capitalize">
              Status: {order.paymentStatus.replace('_', ' ')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Billed To</p>
            <p className="font-semibold text-[#14111A]">{order.customerName}</p>
            <p className="text-slate-600">{order.customerEmail}</p>
            {order.shippingAddress && (
              <p className="text-slate-600 text-xs pt-1">
                {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state}
                {order.shippingAddress.phone ? ` · ${order.shippingAddress.phone}` : ''}
              </p>
            )}
          </div>

          <div className="sm:text-right space-y-1">
            <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Payment Details</p>
            <p className="text-slate-700 capitalize">Gateway: {order.paymentProvider.replace('_', ' ')}</p>
            {order.paymentReference && (
              <p className="font-mono text-xs text-slate-600">Ref: {order.paymentReference}</p>
            )}
            <p className="text-slate-600 text-xs capitalize">
              Stage: {order.productionStage.replace(/_/g, ' ')}
            </p>
          </div>
        </div>

        <div className="border border-[#E6DDF2] rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF9FC] border-b border-[#E6DDF2] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Item &amp; Specification</th>
                <th className="py-3 px-4 font-semibold text-right">Qty</th>
                <th className="py-3 px-4 font-semibold text-right">Unit</th>
                <th className="py-3 px-4 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <tr key={`${item.productId}-${idx}`}>
                  <td className="py-3.5 px-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#3B0A6E] font-semibold">
                      {item.brand === 'crafted' ? '1704 Crafted' : '1704 Avenue'}
                    </p>
                    <p className="font-medium text-[#14111A]">{item.productName}</p>
                    <p className="text-xs text-slate-500">
                      {item.selectedMaterial} · {item.selectedSize} · {item.selectedFinish}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">{item.quantity}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                    {typeof item.unitPriceNgn === 'number' && item.unitPriceNgn > 0
                      ? formatNgn(item.unitPriceNgn)
                      : 'Quote'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                    {item.lineTotalNgn > 0 ? formatNgn(item.lineTotalNgn) : 'Pending'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#E6DDF2]">
          <p className="text-xs text-slate-500">
            Thank you for partnering with 1704 Avenue &amp; 1704 Crafted.
          </p>
          <div className="text-right">
            <span className="text-xs uppercase tracking-wider text-slate-500 block">Order Total</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-[#14111A]">
              {order.subtotalNgn > 0 ? formatNgn(order.subtotalNgn) : 'Awaiting Pricing'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
