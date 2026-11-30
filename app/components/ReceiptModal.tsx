'use client';

import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';

export default function ReceiptModal() {
  const { activeReceiptTx, setActiveReceiptTx, outlets } = useKodpen();

  if (!activeReceiptTx) return null;

  const outlet = outlets.find(o => o.id === (activeReceiptTx.outletId || (activeReceiptTx as any).outlet_id));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>Transaksi Berhasil</span>
          </div>
          <button
            onClick={() => setActiveReceiptTx(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Receipt Paper */}
        <div id="receipt-paper" className="mt-4 p-4 bg-slate-50 border border-dashed border-slate-300 rounded-xl font-mono text-xs text-slate-800 space-y-3">
          <div className="text-center space-y-0.5">
            <h4 className="font-extrabold text-sm tracking-wider uppercase">KODPEN COFFEE</h4>
            <p className="text-[11px] text-slate-600">{outlet?.name || 'Cabang POS'}</p>
            <p className="text-[10px] text-slate-500">{outlet?.address || 'Jl. Kopi Nikmat Indonesia'}</p>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">No. Struk:</span>
              <span className="font-bold">{activeReceiptTx.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Waktu:</span>
              <span>{formatDateTime(activeReceiptTx.timestamp)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Kasir:</span>
              <span>{activeReceiptTx.cashierName || (activeReceiptTx as any).cashier_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Metode:</span>
              <span className="font-bold">{activeReceiptTx.method}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 space-y-1.5 text-[11px]">
            {activeReceiptTx.items?.map((it: any, idx: number) => (
              <div key={idx} className="space-y-0.5">
                <div className="flex justify-between font-bold">
                  <span>{it.name || it.product_name}</span>
                  <span>{formatRupiah(it.price * it.qty)}</span>
                </div>
                <div className="text-slate-500 text-[10px]">
                  {it.qty} x {formatRupiah(it.price)}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal:</span>
              <span>{formatRupiah(activeReceiptTx.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">PPN (10%):</span>
              <span>{formatRupiah(activeReceiptTx.tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-xs pt-1 border-t border-slate-200">
              <span>TOTAL:</span>
              <span className="text-indigo-600">{formatRupiah(activeReceiptTx.total)}</span>
            </div>
            <div className="flex justify-between text-slate-600 pt-0.5">
              <span>Bayar:</span>
              <span>{formatRupiah(activeReceiptTx.paid)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Kembalian:</span>
              <span>{formatRupiah(activeReceiptTx.change)}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-3 text-center text-[10px] text-slate-500">
            Terima kasih atas kunjungan Anda!<br />
            Semoga harimu menyenangkan ☕
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            onClick={() => setActiveReceiptTx(null)}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
          >
            Tutup
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk</span>
          </button>
        </div>
      </div>
    </div>
  );
}
