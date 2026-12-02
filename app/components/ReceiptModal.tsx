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
  AddOnsTarget,
  partitionReceiptItems,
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
  const { activeReceiptTx, setActiveReceiptTx, outlets, products, showToast } = useKodpen();

  const [paperWidth, setPaperWidth] = useState<PaperWidth>('58mm');
  const [baudRate, setBaudRate] = useState<number>(9600);
  const [addOnsTarget, setAddOnsTarget] = useState<AddOnsTarget>('auto');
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
    setAddOnsTarget('auto');
    setPrinterError(null);
  }, [activeReceiptTx]);

  if (!activeReceiptTx) return null;

  const outlet = outlets.find(
    o => o.id === (activeReceiptTx.outletId || (activeReceiptTx as any).outlet_id)
  );
  const customerName = activeReceiptTx.customerName || (activeReceiptTx as any).customer_name;
  const tableNumber = activeReceiptTx.tableNumber || (activeReceiptTx as any).table_number;
  const cashierName = activeReceiptTx.cashierName || (activeReceiptTx as any).cashier_name;
  const discountVal = Number(activeReceiptTx.discount) || 0;

  const {
    customerItems,
    baristaItems,
    dapurItems,
    addOnItems,
    totalTickets,
  } = partitionReceiptItems(activeReceiptTx, products, addOnsTarget);

  const printOptions = { products, addOnsTarget };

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
    printReceiptViaBrowser(activeReceiptTx, outlet, paperWidth, printOptions);
  };

  const handleBluetoothPrint = async (forceReconnect = false) => {
    setPrinterError(null);
    setPrintingTarget('bluetooth');
    try {
      if (forceReconnect) {
        await connectBluetoothPrinter(true);
      }
      const name = await printViaBluetooth(activeReceiptTx, outlet, paperWidth, printOptions);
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
      const name = await printViaUsb(activeReceiptTx, outlet, paperWidth, printOptions);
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
      const name = await printViaSerial(
        activeReceiptTx,
        outlet,
        paperWidth,
        baudRate,
        printOptions
      );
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
      printViaRawBT(activeReceiptTx, outlet, paperWidth, printOptions);
    } catch (err: any) {
      setPrinterError(err?.message || 'Gagal membuka RawBT.');
    }
  };

  let ticketSeq = 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/45 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-zinc-200 my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 no-print">
          <div className="flex items-center gap-2 text-zinc-900 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Transaksi Berhasil ({totalTickets} Salinan Struk)</span>
          </div>
          <button
            onClick={() => setActiveReceiptTx(null)}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Flexible Add Ons Routing Selector (muncul otomatis jika ada item Add Ons) */}
        {addOnItems.length > 0 && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5 no-print">
            <p className="text-[11px] font-bold text-emerald-800">
              Tujuan Struk Add Ons (Fleksibel):
            </p>
            <div className="grid grid-cols-4 gap-1">
              {[
                { id: 'auto', label: 'Otomatis' },
                { id: 'barista', label: 'Barista' },
                { id: 'dapur', label: 'Dapur' },
                { id: 'both', label: 'Keduanya' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAddOnsTarget(opt.id as AddOnsTarget)}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition ${
                    addOnsTarget === opt.id
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-white text-zinc-700 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Printable Receipt Paper */}
        <div
          id="receipt-paper"
          className="mt-4 p-4 bg-zinc-50 border border-dashed border-zinc-300 rounded-xl font-mono text-xs text-zinc-900 space-y-5"
        >
          {/* 1. STRUK CUSTOMER */}
          <div className="space-y-2.5">
            <div className="text-center space-y-0.5">
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold tracking-wider">
                1/{totalTickets} • STRUK CUSTOMER
              </span>
              <h4 className="font-extrabold text-sm tracking-wider uppercase text-zinc-900 pt-1">
                KODPEN COFFEE
              </h4>
              <p className="text-[11px] font-semibold text-zinc-700">
                {outlet?.name || 'Cabang POS'}
              </p>
              <p className="text-[10px] text-zinc-500">
                {outlet?.address || 'Jl. Kopi Nikmat Indonesia'}
              </p>
            </div>

            <div className="border-t border-dashed border-zinc-300 pt-2 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-zinc-500">No. Struk:</span>
                <span className="font-bold text-zinc-900">{activeReceiptTx.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Waktu:</span>
                <span>{formatDateTime(activeReceiptTx.timestamp || '')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Kasir:</span>
                <span>{cashierName}</span>
              </div>
              {customerName && (
                <div className="flex justify-between">
                  <span className="text-zinc-500">Pelanggan:</span>
                  <span className="font-bold text-zinc-900">{customerName}</span>
                </div>
              )}
              {tableNumber && (
                <div className="flex justify-between">
                  <span className="text-zinc-500">No. Meja:</span>
                  <span className="font-bold text-zinc-900">{tableNumber}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-zinc-500">Metode:</span>
                <span className="font-bold text-zinc-900">{activeReceiptTx.method}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-zinc-300 pt-2 space-y-1.5 text-[11px]">
              {customerItems.map((it: any, idx: number) => (
                <div key={idx} className="space-y-0.5">
                  <div className="flex justify-between font-bold">
                    <span>{it.name || it.product_name}</span>
                    <span>{formatRupiah(it.price * it.qty)}</span>
                  </div>
                  <div className="text-zinc-500 text-[10px]">
                    {it.qty} x {formatRupiah(it.price)}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-zinc-300 pt-2 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-zinc-500">Subtotal:</span>
                <span>{formatRupiah(activeReceiptTx.subtotal)}</span>
              </div>
              {discountVal > 0 && (
                <div className="flex justify-between text-rose-600 font-semibold">
                  <span>Potongan:</span>
                  <span>-{formatRupiah(discountVal)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-xs pt-1 border-t border-zinc-300">
                <span>TOTAL:</span>
                <span>{formatRupiah(activeReceiptTx.total)}</span>
              </div>
              <div className="flex justify-between text-zinc-500 pt-0.5">
                <span>Bayar:</span>
                <span>{formatRupiah(activeReceiptTx.paid)}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Kembalian:</span>
                <span>{formatRupiah(activeReceiptTx.change)}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-zinc-300 pt-2 text-center text-[10px] text-zinc-500">
              Terima kasih atas kunjungan Anda!
            </div>
          </div>

          {/* 2. STRUK BARISTA (hanya muncul jika ada Kopi / Non-Kopi / Add Ons ke Barista) */}
          {baristaItems.length > 0 && (
            <div className="border-t-2 border-dashed border-zinc-300 pt-4 space-y-2">
              <div className="text-center">
                <span className="inline-block px-2 py-0.5 rounded bg-zinc-200 text-zinc-900 text-[10px] font-bold tracking-wider">
                  {++ticketSeq}/{totalTickets} • STRUK BARISTA
                </span>
                <p className="text-[11px] font-bold text-zinc-800 mt-1">
                  {outlet?.name || 'Cabang POS'}
                </p>
              </div>
              <div className="border-t border-dashed border-zinc-300 pt-2 space-y-0.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-zinc-500">No. Struk:</span>
                  <span className="font-bold">{activeReceiptTx.id}</span>
                </div>
                {customerName && (
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Pelanggan:</span>
                    <span className="font-bold">{customerName}</span>
                  </div>
                )}
                {tableNumber && (
                  <div className="flex justify-between">
                    <span className="text-zinc-500">No. Meja:</span>
                    <span className="font-bold">{tableNumber}</span>
                  </div>
                )}
              </div>
              <div className="border-t border-dashed border-zinc-300 pt-2 space-y-1 text-[11px]">
                {baristaItems.map((it: any, idx: number) => (
                  <div key={idx} className="flex justify-between font-bold">
                    <span>{it.name || it.product_name}</span>
                    <span>{it.qty}x</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. STRUK DAPUR (hanya muncul jika ada Makanan & Snack / Add Ons ke Dapur) */}
          {dapurItems.length > 0 && (
            <div className="border-t-2 border-dashed border-zinc-300 pt-4 space-y-2">
              <div className="text-center">
                <span className="inline-block px-2 py-0.5 rounded bg-zinc-200 text-zinc-900 text-[10px] font-bold tracking-wider">
                  {++ticketSeq}/{totalTickets} • STRUK DAPUR
                </span>
                <p className="text-[11px] font-bold text-zinc-800 mt-1">
                  {outlet?.name || 'Cabang POS'}
                </p>
              </div>
              <div className="border-t border-dashed border-zinc-300 pt-2 space-y-0.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-zinc-500">No. Struk:</span>
                  <span className="font-bold">{activeReceiptTx.id}</span>
                </div>
                {customerName && (
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Pelanggan:</span>
                    <span className="font-bold">{customerName}</span>
                  </div>
                )}
                {tableNumber && (
                  <div className="flex justify-between">
                    <span className="text-zinc-500">No. Meja:</span>
                    <span className="font-bold">{tableNumber}</span>
                  </div>
                )}
              </div>
              <div className="border-t border-dashed border-zinc-300 pt-2 space-y-1 text-[11px]">
                {dapurItems.map((it: any, idx: number) => (
                  <div key={idx} className="flex justify-between font-bold">
                    <span>{it.name || it.product_name}</span>
                    <span>{it.qty}x</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pengaturan & Koneksi Printer Thermal Langsung */}
        <div className="mt-4 p-3 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2.5 no-print">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-zinc-800">
              Koneksi Printer Thermal
            </span>
            <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-zinc-200">
              {(['58mm', '80mm'] as PaperWidth[]).map(w => (
                <button
                  key={w}
                  type="button"
                  onClick={() => handleWidthChange(w)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition ${
                    paperWidth === w
                      ? 'bg-emerald-600 text-white'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex gap-1">
              <button
                type="button"
                disabled={printingTarget !== null}
                onClick={() => handleBluetoothPrint(false)}
                className="flex-1 py-2 px-2.5 rounded-lg bg-white hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-300 text-zinc-800 text-[11px] font-semibold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Bluetooth className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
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
                  className="px-2 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-500 hover:text-zinc-900"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex gap-1">
              <button
                type="button"
                disabled={printingTarget !== null}
                onClick={() => handleUsbPrint(false)}
                className="flex-1 py-2 px-2.5 rounded-lg bg-white hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-300 text-zinc-800 text-[11px] font-semibold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Usb className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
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
                  className="px-2 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-500 hover:text-zinc-900"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex gap-1">
              <button
                type="button"
                disabled={printingTarget !== null}
                onClick={() => handleSerialPrint(false)}
                className="flex-1 py-2 px-2.5 rounded-lg bg-white hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-300 text-zinc-800 text-[11px] font-semibold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Cable className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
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
                className="px-1.5 rounded-lg bg-white border border-zinc-200 text-[10px] text-zinc-700 outline-none"
              >
                <option value={9600}>9600</option>
                <option value={115200}>115200</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleRawBTPrint}
              className="py-2 px-2.5 rounded-lg bg-white hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-300 text-zinc-800 text-[11px] font-semibold transition flex items-center justify-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>RawBT (Android)</span>
            </button>
          </div>

          {printerError && (
            <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-[10px] text-rose-700 flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
              <span>{printerError}</span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 no-print">
          <button
            onClick={() => setActiveReceiptTx(null)}
            className="flex-1 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-semibold transition"
          >
            Tutup
          </button>
          <button
            onClick={handleBrowserPrint}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Browser / OS</span>
          </button>
        </div>
      </div>
    </div>
  );
}
