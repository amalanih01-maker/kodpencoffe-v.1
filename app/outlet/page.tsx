'use client';

import React, { useState } from 'react';
import {
  Store,
  MapPin,
  Pencil,
  Plus,
  X,
  Check,
  ShieldAlert,
  Users,
  Receipt,
  QrCode,
} from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';
import { Outlet } from '@/lib/types';
import QrTableModal from '@/app/components/QrTableModal';

export default function OutletPage() {
  const {
    outlets,
    users,
    transactions,
    currentUser,
    handleSaveOutlet,
    showToast,
  } = useKodpen();

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [qrModalOutletId, setQrModalOutletId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    id?: string;
    code: string;
    name: string;
    address: string;
  }>({
    code: '',
    name: '',
    address: '',
  });

  if (!isSuperadmin) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-zinc-200 text-center max-w-md mx-auto my-12 shadow-sm">
        <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto mb-4 opacity-80" />
        <h2 className="text-xl font-bold text-zinc-900 mb-2">Akses Dibatasi</h2>
        <p className="text-zinc-500 text-xs">
          Halaman Manajemen Outlet & Alamat hanya dapat diakses oleh Superadmin.
        </p>
      </div>
    );
  }

  const handleOpenEdit = (outlet: Outlet) => {
    setFormData({
      id: outlet.id,
      code: outlet.code,
      name: outlet.name,
      address: outlet.address || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setFormData({
      code: `O-${outlets.length + 1}`,
      name: '',
      address: '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Nama outlet wajib diisi!', 'warning');
      return;
    }
    if (!formData.address.trim()) {
      showToast('Alamat outlet wajib diisi!', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      await handleSaveOutlet(formData);
      setIsModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-zinc-900 text-base flex items-center gap-2">
            <Store className="w-5 h-5 text-zinc-700" />
            <span>Kelola Nama & Alamat Outlet</span>
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Perubahan nama dan alamat cabang otomatis tampil di Mode Kasir, Dashboard, serta Struk Cetak.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setQrModalOutletId(outlets[0]?.id || 'OUTLET_1')}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-semibold shadow-xs transition flex items-center gap-2"
          >
            <QrCode className="w-4 h-4 text-emerald-600" />
            <span>QR Order Meja</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Outlet</span>
          </button>
        </div>
      </div>

      {/* Outlet Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {outlets.map(outlet => {
          const cashierCount = users.filter(
            u => u.role === 'KASIR' && u.outlet_id === outlet.id
          ).length;
          const txCount = transactions.filter(
            t => (t.outletId || (t as any).outlet_id) === outlet.id
          ).length;

          return (
            <div
              key={outlet.id}
              className="bg-white rounded-2xl border border-zinc-200 hover:border-emerald-400 transition p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-800 flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-[10px] font-bold text-zinc-700 mb-1">
                        {outlet.code}
                      </span>
                      <h4 className="font-bold text-sm text-zinc-900 truncate">
                        {outlet.name}
                      </h4>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {outlet.address || 'Alamat belum diatur'}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{cashierCount} Kasir</span>
                  </span>
                  <span className="text-zinc-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <Receipt className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{txCount} Transaksi</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(outlet)}
                  className="py-2.5 px-3 rounded-xl bg-zinc-50 hover:bg-emerald-600 text-zinc-800 hover:text-white border border-zinc-200 text-xs font-semibold transition flex items-center justify-center gap-1.5"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Ubah Info</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQrModalOutletId(outlet.id)}
                  className="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-xs font-semibold transition flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>QR Meja</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Edit / Tambah Outlet */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="font-bold text-zinc-900 text-base">
                {formData.id ? 'Ubah Nama & Alamat Outlet' : 'Tambah Outlet Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-800 mb-1">
                  Kode Cabang
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={e => setFormData({ ...formData, code: e.target.value })}
                  placeholder="Contoh: O-1"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-800 mb-1">
                  Nama Outlet
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Kodpen Coffee - Sudirman"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-800 mb-1">
                  Alamat Lengkap (Tampil di Struk)
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Contoh: Jl. Jend. Sudirman No. 10, Jakarta Pusat"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSaving ? 'Menyimpan...' : 'Simpan Outlet'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <QrTableModal
        isOpen={Boolean(qrModalOutletId)}
        onClose={() => setQrModalOutletId(null)}
        initialOutletId={qrModalOutletId || undefined}
      />
    </div>
  );
}
