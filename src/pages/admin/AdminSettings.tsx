import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../components/Toast';
import { StoreSettings } from '../../types';
import { formatIDR } from '../../utils/currency';
import {
  Settings,
  Store,
  Phone,
  MapPin,
  Clock,
  Truck,
  Save,
  ShieldAlert,
} from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const { settings, updateSettings } = useStore();
  const { showToast } = useToast();

  const [form, setForm] = useState<StoreSettings>({ ...settings });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      storeName: form.storeName.trim(),
      whatsappNumber: form.whatsappNumber.trim(),
      storeAddress: form.storeAddress.trim(),
      operationalHours: form.operationalHours.trim(),
      deliveryFee: Number(form.deliveryFee) || 0,
      lowStockThreshold: Number(form.lowStockThreshold) || 15,
    });
    showToast('Pengaturan toko berhasil disimpan.', 'success');
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <span className="text-xs font-bold text-[#FF3B20] uppercase tracking-wider">
          Konfigurasi Sistem
        </span>
        <h1
          className="text-2xl sm:text-3xl font-black text-[#191919] tracking-tight mt-0.5"
          style={{ fontFamily: 'Plus Jakarta Sans' }}
        >
          Pengaturan Toko & Preferensi
        </h1>
        <p className="text-stone-500 text-xs sm:text-sm mt-1">
          Pengaturan ini disimpan di LocalStorage dan langsung memengaruhi perhitungan checkout serta link WhatsApp.
        </p>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-4">
          <h2 className="font-bold text-base text-[#191919] pb-2 border-b border-stone-100 flex items-center gap-2">
            <Store className="w-4 h-4 text-[#FF3B20]" />
            <span>Identitas & Kontak Toko</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Nama Toko / Brand
              </label>
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                required
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Nomor WhatsApp Toko
              </label>
              <input
                type="tel"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                required
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
              />
              <span className="text-[10px] text-stone-400 block mt-0.5">
                Format nomor: 628123456789 (tanpa spasi)
              </span>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Alamat Fisik Toko
              </label>
              <textarea
                rows={2}
                value={form.storeAddress}
                onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
                required
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Jam Operasional
              </label>
              <input
                type="text"
                value={form.operationalHours}
                onChange={(e) => setForm({ ...form, operationalHours: e.target.value })}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-stone-100">
          <h2 className="font-bold text-base text-[#191919] pb-2 border-b border-stone-100 flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#FF3B20]" />
            <span>Biaya Pengantaran & Ambang Batas</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Biaya Pengantaran Kurir (Rp)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={form.deliveryFee}
                onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
              />
              <span className="text-[10px] text-stone-400 block mt-0.5">
                Diterapkan jika memilih metode Delivery
              </span>
            </div>



            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Ambang Batas Stok Kritis
              </label>
              <input
                type="number"
                min={1}
                value={form.lowStockThreshold}
                onChange={(e) => setForm({ ...form, lowStockThreshold: Number(e.target.value) })}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
              />
              <span className="text-[10px] text-stone-400 block mt-0.5">
                Memicu notifikasi Low Stock
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#FF3B20] hover:bg-[#D92B17] text-white font-bold text-xs uppercase tracking-wider shadow-sm flex items-center gap-2 active:scale-95 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </form>
    </div>
  );
};
