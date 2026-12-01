import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatIDR, formatWeight } from '../utils/currency';
import { generateWhatsAppOrderUrl } from '../utils/whatsapp';
import { PaymentProofViewer } from '../components/PaymentProofViewer';
import {
  Receipt,
  Search,
  MessageSquare,
  ShoppingBag,
  ArrowRight,
  Truck,
  Store,
  FileCheck2,
} from 'lucide-react';

export const OrderHistory: React.FC = () => {
  const { orders, settings } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');

  const filteredOrders = orders.filter((order) => {
    if (statusFilter === 'Dengan Bukti' && !order.paymentProof) return false;
    if (statusFilter !== 'Semua' && statusFilter !== 'Dengan Bukti' && order.orderStatus !== statusFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.includes(q)
      );
    }
    return true;
  });

  const filters = ['Semua', 'Dengan Bukti', 'Menunggu Konfirmasi', 'Diproses', 'Dalam Pengantaran', 'Selesai'];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#FF3B20] uppercase tracking-wider">
            Transaksi Anda
          </span>
          <h1
            className="text-2xl sm:text-3xl font-black text-[#191919] tracking-tight mt-0.5"
            style={{ fontFamily: 'Plus Jakarta Sans' }}
          >
            Riwayat Pemesanan
          </h1>
          <p className="text-stone-500 text-xs sm:text-sm mt-1">
            Pantau status pesanan dan lihat bukti pembayaran QRIS yang telah Anda lampirkan.
          </p>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3B20] hover:bg-[#D92B17] text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-colors"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Belanja Lagi</span>
        </Link>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Cari no. pesanan atau nama..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 text-xs pl-9 focus:outline-none focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {filters.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-[#191919] text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
            <Receipt className="w-8 h-8" />
          </div>
          <div>
            <h2 className="font-bold text-lg text-[#191919]">Belum Ada Riwayat Pesanan</h2>
            <p className="text-stone-500 text-xs sm:text-sm max-w-md mx-auto mt-1">
              Pesanan yang Anda buat akan tampil di sini beserta status dan bukti pembayarannya.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF3B20] text-white font-bold text-xs uppercase"
          >
            <span>Mulai Belanja</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const waUrl = generateWhatsAppOrderUrl(settings.whatsappNumber, order);
            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-xs space-y-4"
              >
                {/* Top Order Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-sm text-[#FF3B20]">
                        {order.id}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          order.orderStatus === 'Selesai'
                            ? 'bg-emerald-50 text-emerald-700'
                            : order.orderStatus === 'Dibatalkan'
                            ? 'bg-red-50 text-red-600'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          order.paymentStatus === 'Lunas'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {order.paymentMethod} • {order.paymentStatus}
                      </span>
                      {order.paymentProof && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                          <FileCheck2 className="w-3 h-3" />
                          <span>Bukti Terlampir</span>
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone-500 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-stone-800">{order.customerName}</span>
                      <span>•</span>
                      <span>
                        {new Date(order.createdAt).toLocaleString('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        {order.fulfillmentMethod === 'delivery' ? (
                          <Truck className="w-3.5 h-3.5 text-[#FF3B20]" />
                        ) : (
                          <Store className="w-3.5 h-3.5 text-[#FF3B20]" />
                        )}
                        {order.fulfillmentMethod === 'delivery' ? 'Delivery' : 'Pickup'}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">
                      Total Pembayaran
                    </span>
                    <span className="text-xl font-black text-[#191919]">
                      {formatIDR(order.total)}
                    </span>
                  </div>
                </div>

                {/* Items Summary */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  <div className={`${order.paymentProof ? 'md:col-span-7' : 'md:col-span-12'} space-y-2`}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Daftar Produk ({order.items.length})
                    </div>
                    <div className="divide-y divide-stone-100 border border-stone-200/70 rounded-2xl overflow-hidden bg-stone-50/40">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-bold text-stone-900">
                              {item.productName || (item as any).name}
                            </div>
                            <div className="text-[11px] text-stone-400">
                              {formatWeight(item.quantity, item.unit)} × {formatIDR(item.unitPrice)}
                            </div>
                          </div>
                          <span className="font-bold text-stone-900">
                            {formatIDR(item.subtotal)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bukti Pembayaran */}
                  {order.paymentProof && (
                    <div className="md:col-span-5 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                        Bukti Pembayaran QRIS
                      </div>
                      <PaymentProofViewer paymentProof={order.paymentProof} />
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-100">
                  <Link
                    to={`/order-success/${order.id}`}
                    className="px-4 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold transition-colors"
                  >
                    Detail Struk
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Konfirmasi WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
