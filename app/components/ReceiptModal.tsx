'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Printer,
  CheckCircle2,
  Bluetooth,
  Usb,
  Cable,
  Smartphone,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';
import {
  PaperWidth,
  getSavedPaperWidth,
  savePaperWidth,
  getSavedBaudRate,
  saveBaudRate,
  getConnectedPrinterNames,
  connectBluetoothPrinter,
  connectUsbPrinter,
  connectSerialPrinter,
  printViaBluetooth,
  printViaUsb,
  printViaSerial,
  printViaRawBT,
  printReceiptViaBrowser,
} from '@/lib/thermalPrinter';

export default function ReceiptModal() {
  const { activeReceiptTx, setActiveReceiptTx, outlets, showToast } = useKodpen();

  const [paperWidth, setPaperWidth] = useState<PaperWidth>('58mm');
  const [baudRate, setBaudRate] = useState<number>(9600);
  const [connected, setConnected] = useState<{
    bluetooth: string | null;
    usb: string | null;
    serial: string | null;
  }>({ bluetooth: null, usb: null, serial: null });
  const [printingTarget, setPrintingTarget] = useState<string | null>(null);
  const [printerError, setPrinterError] = useState<string | null>(null);

  useEffect(() => {
    setPaperWidth(getSavedPaperWidth());
    setBaudRate(getSavedBaudRate());
    setConnected(getConnectedPrinterNames());
    setPrinterError(null);
  }, [activeReceiptTx]);

  if (!activeReceiptTx) return null;

  const outlet = outlets.find(
    o => o.id === (activeReceiptTx.outletId || (activeReceiptTx as any).outlet_id)
  );
  const customerName = activeReceiptTx.customerName || (activeReceiptTx as any).customer_name;
  const tableNumber = activeReceiptTx.tableNumber || (activeReceiptTx as any).table_number;

  const refreshConnected = () => {
    setConnected(getConnectedPrinterNames());
  };

  const handleWidthChange = (width: PaperWidth) => {
    setPaperWidth(width);
    savePaperWidth(width);
  };

  const handleBaudChange = (baud: number) => {
    setBaudRate(baud);
    saveBaudRate(baud);
  };

  const handleBrowserPrint = () => {
    setPrinterError(null);
    printReceiptViaBrowser(activeReceiptTx, outlet, paperWidth);
  };

  const handleBluetoothPrint = async (forceReconnect = false) => {
    setPrinterError(null);
    setPrintingTarget('bluetooth');
    try {
      if (forceReconnect) {
        await connectBluetoothPrinter(true);
      }
      const name = await printViaBluetooth(activeReceiptTx, outlet, paperWidth);
      refreshConnected();
      showToast(`Struk dicetak ke ${name}`);
    } catch (err: any) {
      if (err?.name !== 'NotFoundError') {
        setPrinterError(err?.message || 'Gagal mencetak via Bluetooth.');
      }
    } finally {
      setPrintingTarget(null);
    }
  };

  const handleUsbPrint = async (forceReconnect = false) => {
    setPrinterError(null);
    setPrintingTarget('usb');
    try {
      if (forceReconnect) {
        await connectUsbPrinter(true);
      }
      const name = await printViaUsb(activeReceiptTx, outlet, paperWidth);
      refreshConnected();
      showToast(`Struk dicetak ke ${name}`);
    } catch (err: any) {
      if (err?.name !== 'NotFoundError') {
        setPrinterError(err?.message || 'Gagal mencetak via USB.');
      }
    } finally {
      setPrintingTarget(null);
    }
  };

  const handleSerialPrint = async (forceReconnect = false) => {
    setPrinterError(null);
    setPrintingTarget('serial');
    try {
      if (forceReconnect) {
        await connectSerialPrinter(baudRate, true);
      }
      const name = await printViaSerial(activeReceiptTx, outlet, paperWidth, baudRate);
      refreshConnected();
      showToast(`Struk dicetak ke ${name}`);
    } catch (err: any) {
      if (err?.name !== 'NotFoundError') {
        setPrinterError(err?.message || 'Gagal mencetak via Serial / Port COM.');
      }
    } finally {
      setPrintingTarget(null);
    }
  };

  const handleRawBTPrint = () => {
    setPrinterError(null);
    try {
      printViaRawBT(activeReceiptTx, outlet, paperWidth);
    } catch (err: any) {
      setPrinterError(err?.message || 'Gagal membuka RawBT.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="bg-[#0D0E12] rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-[#D4AF37]/30 my-auto max-h-[92vh] overflow-y-auto">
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
        <div
          id="receipt-paper"
          className="mt-4 p-4 bg-[#07080A] border border-dashed border-[#D4AF37]/35 rounded-xl font-mono text-xs text-zinc-100 space-y-3"
        >
          <div className="text-center space-y-0.5">
            <h4 className="font-extrabold text-sm tracking-wider uppercase text-[#F3E5AB]">
              KODPEN COFFEE
            </h4>
            <p className="text-[11px] text-zinc-300">{outlet?.name || 'Cabang POS'}</p>
            <p className="text-[10px] text-zinc-500">
              {outlet?.address || 'Jl. Kopi Nikmat Indonesia'}
            </p>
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
            {customerName && (
              <div className="flex justify-between">
                <span className="text-zinc-400">Pelanggan:</span>
                <span className="font-bold text-[#F3E5AB]">{customerName}</span>
              </div>
            )}
            {tableNumber && (
              <div className="flex justify-between">
                <span className="text-zinc-400">No. Meja:</span>
                <span className="font-bold text-[#F3E5AB]">{tableNumber}</span>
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

        {/* Pengaturan & Koneksi Printer Thermal Langsung */}
        <div className="mt-4 p-3 rounded-xl bg-[#07080A] border border-[#D4AF37]/20 space-y-2.5 no-print">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#F3E5AB]">
              Koneksi Printer Langsung (Thermal)
            </span>
            <div className="flex items-center gap-1 bg-[#141519] p-0.5 rounded-lg border border-[#D4AF37]/20">
              {(['58mm', '80mm'] as PaperWidth[]).map(w => (
                <button
                  key={w}
                  type="button"
                  onClick={() => handleWidthChange(w)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition ${
                    paperWidth === w
                      ? 'bg-[#D4AF37] text-[#050505]'
                      : 'text-zinc-400 hover:text-[#F3E5AB]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Bluetooth BLE */}
            <div className="flex gap-1">
              <button
                type="button"
                disabled={printingTarget !== null}
                onClick={() => handleBluetoothPrint(false)}
                className="flex-1 py-2 px-2.5 rounded-lg bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F3E5AB] text-[11px] font-semibold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Bluetooth className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span className="truncate">
                  {printingTarget === 'bluetooth'
                    ? 'Mencetak...'
                    : connected.bluetooth
                    ? `BT: ${connected.bluetooth}`
                    : 'Bluetooth'}
                </span>
              </button>
              {connected.bluetooth && (
                <button
                  type="button"
                  title="Ganti Printer Bluetooth"
                  onClick={() => handleBluetoothPrint(true)}
                  className="px-2 rounded-lg bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-zinc-400 hover:text-[#F3E5AB]"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* USB Direct */}
            <div className="flex gap-1">
              <button
                type="button"
                disabled={printingTarget !== null}
                onClick={() => handleUsbPrint(false)}
                className="flex-1 py-2 px-2.5 rounded-lg bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F3E5AB] text-[11px] font-semibold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Usb className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span className="truncate">
                  {printingTarget === 'usb'
                    ? 'Mencetak...'
                    : connected.usb
                    ? `USB: ${connected.usb}`
                    : 'USB Langsung'}
                </span>
              </button>
              {connected.usb && (
                <button
                  type="button"
                  title="Ganti Printer USB"
                  onClick={() => handleUsbPrint(true)}
                  className="px-2 rounded-lg bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-zinc-400 hover:text-[#F3E5AB]"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Serial / COM Port (Windows Bluetooth SPP & USB-Serial) */}
            <div className="flex gap-1">
              <button
                type="button"
                disabled={printingTarget !== null}
                onClick={() => handleSerialPrint(false)}
                className="flex-1 py-2 px-2.5 rounded-lg bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F3E5AB] text-[11px] font-semibold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Cable className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span className="truncate">
                  {printingTarget === 'serial'
                    ? 'Mencetak...'
                    : connected.serial
                    ? connected.serial
                    : 'Port COM / Serial'}
                </span>
              </button>
              <select
                aria-label="Baud rate"
                value={baudRate}
                onChange={e => handleBaudChange(Number(e.target.value))}
                className="px-1.5 rounded-lg bg-[#141519] border border-[#D4AF37]/30 text-[10px] text-zinc-300 outline-none"
              >
                <option value={9600}>9600</option>
                <option value={115200}>115200</option>
              </select>
            </div>

            {/* RawBT Android */}
            <button
              type="button"
              onClick={handleRawBTPrint}
              className="py-2 px-2.5 rounded-lg bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F3E5AB] text-[11px] font-semibold transition flex items-center justify-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span>RawBT (Android)</span>
            </button>
          </div>

          {printerError && (
            <div className="p-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-[10px] text-rose-200 flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>{printerError}</span>
            </div>
          )}

          <p className="text-[10px] text-zinc-500 leading-relaxed">
            Tips: Jika printer tidak muncul di dialog browser, gunakan <strong className="text-zinc-300">Bluetooth</strong> / <strong className="text-zinc-300">Port COM</strong> (Windows Bluetooth SPP) / <strong className="text-zinc-300">RawBT</strong> (Android) lewat Chrome atau Edge.
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 no-print">
          <button
            onClick={() => setActiveReceiptTx(null)}
            className="flex-1 py-2.5 rounded-xl bg-[#141519] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold transition"
          >
            Tutup
          </button>
          <button
            onClick={handleBrowserPrint}
            className="flex-1 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-bold shadow-sm transition flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Browser / OS</span>
          </button>
        </div>
      </div>
    </div>
  );
}
