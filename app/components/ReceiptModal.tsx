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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#0D0E12] rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#D4AF37]/30">
        <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15 no-print">
          <div className="flex items-center gap-2 text-[#F3E5AB] font-bold text-sm">
            <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
            <span>Transaksi Berhasil</span>
          </div>
          <button
            onClick={() => setActiveReceiptTx(null)}
            className="p-1 rounded-lg text-zinc-400 hover:text-[#F3E5AB] hover:bg-[#D4AF37]/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Receipt Paper */}
        <div id="receipt-paper" className="mt-4 p-4 bg-[#07080A] border border-dashed border-[#D4AF37]/35 rounded-xl font-mono text-xs text-zinc-100 space-y-3">
          <div className="text-center space-y-0.5">
            <h4 className="font-extrabold text-sm tracking-wider uppercase text-[#F3E5AB]">KODPEN COFFEE</h4>
            <p className="text-[11px] text-zinc-300">{outlet?.name || 'Cabang POS'}</p>
            <p className="text-[10px] text-zinc-500">{outlet?.address || 'Jl. Kopi Nikmat Indonesia'}</p>
          </div>

          <div className="border-t border-dashed border-[#D4AF37]/25 pt-2 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-zinc-400">No. Struk:</span>
              <span className="font-bold text-[#F3E5AB]">{activeReceiptTx.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Waktu:</span>
              <span>{formatDateTime(activeReceiptTx.timestamp || '')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Kasir:</span>
              <span>{activeReceiptTx.cashierName || (activeReceiptTx as any).cashier_name}</span>
            </div>
            {activeReceiptTx.customerName && (
              <div className="flex justify-between">
                <span className="text-zinc-400">Pelanggan:</span>
                <span className="font-bold text-[#F3E5AB]">{activeReceiptTx.customerName}</span>
              </div>
            )}
            {activeReceiptTx.tableNumber && (
              <div className="flex justify-between">
                <span className="text-zinc-400">No. Meja:</span>
                <span className="font-bold text-[#F3E5AB]">{activeReceiptTx.tableNumber}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-zinc-400">Metode:</span>
              <span className="font-bold text-[#D4AF37]">{activeReceiptTx.method}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-[#D4AF37]/25 pt-2 space-y-1.5 text-[11px]">
            {activeReceiptTx.items?.map((it: any, idx: number) => (
              <div key={idx} className="space-y-0.5">
                <div className="flex justify-between font-bold">
                  <span>{it.name || it.product_name}</span>
                  <span>{formatRupiah(it.price * it.qty)}</span>
                </div>
                <div className="text-zinc-400 text-[10px]">
                  {it.qty} x {formatRupiah(it.price)}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-[#D4AF37]/25 pt-2 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-zinc-400">Subtotal:</span>
              <span>{formatRupiah(activeReceiptTx.subtotal)}</span>
            </div>
            <div className="flex justify-between font-bold text-xs pt-1 border-t border-[#D4AF37]/20">
              <span>TOTAL:</span>
              <span className="text-[#D4AF37]">{formatRupiah(activeReceiptTx.total)}</span>
            </div>
            <div className="flex justify-between text-zinc-400 pt-0.5">
              <span>Bayar:</span>
              <span>{formatRupiah(activeReceiptTx.paid)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Kembalian:</span>
              <span>{formatRupiah(activeReceiptTx.change)}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-[#D4AF37]/25 pt-3 text-center text-[10px] text-zinc-400">
            Terima kasih atas kunjungan Anda!<br />
            Semoga harimu menyenangkan ☕
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 no-print">
          <button
            onClick={() => setActiveReceiptTx(null)}
            className="flex-1 py-2.5 rounded-xl bg-[#141519] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold transition"
          >
            Tutup
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-bold shadow-sm transition flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk</span>
          </button>
        </div>
      </div>
    </div>
  );
}
