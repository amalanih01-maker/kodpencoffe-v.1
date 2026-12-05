'use client';

import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  QrCode,
  Download,
  Printer,
  Copy,
  ExternalLink,
  Check,
  Store,
  Hash,
  Plus,
} from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';
import { getSupabaseConfigInfo } from '@/lib/supabase';

const DEFAULT_TABLES = ['1', '2', '3', '4', '5', '6', '7', '8'];

interface QrTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialOutletId?: string;
  lockOutlet?: boolean;
}

export default function QrTableModal({
  isOpen,
  onClose,
  initialOutletId,
  lockOutlet = false,
}: QrTableModalProps) {
  const { outlets, handleSaveOutletTables, showToast } = useKodpen();
  const [selectedOutletId, setSelectedOutletId] = useState<string>(
    initialOutletId || outlets[0]?.id || 'OUTLET_1'
  );
  const [tableInput, setTableInput] = useState<string>('1');
  const [newTableName, setNewTableName] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [includeLocalSbConfig, setIncludeLocalSbConfig] = useState<boolean>(true);
  const [isPrintingAll, setIsPrintingAll] = useState<boolean>(false);

  const sbInfo = useMemo(() => {
    if (!isOpen) return null;
    return getSupabaseConfigInfo();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && initialOutletId) {
      setSelectedOutletId(initialOutletId);
    } else if (isOpen && !selectedOutletId && outlets[0]) {
      setSelectedOutletId(outlets[0].id);
    }
  }, [isOpen, initialOutletId, outlets, selectedOutletId]);

  const activeOutlet =
    outlets.find(o => o.id === selectedOutletId) || outlets[0];

  const outletTables = useMemo(() => {
    return activeOutlet?.tables && activeOutlet.tables.length > 0
      ? activeOutlet.tables
      : DEFAULT_TABLES;
  }, [activeOutlet?.tables]);

  const nextSuggestedTable = useMemo(() => {
    const nums = outletTables
      .map(t => Number(t))
      .filter(n => Number.isFinite(n) && n > 0);
    const maxNum = nums.length > 0 ? Math.max(...nums) : outletTables.length;
    return String(maxNum + 1);
  }, [outletTables]);

  const buildOrderUrl = (tableVal: string) => {
    if (typeof window === 'undefined') return '';
    const origin = window.location.origin;
    const params = new URLSearchParams();
    params.set('outlet', activeOutlet?.id || selectedOutletId || 'OUTLET_1');
    if (tableVal.trim()) {
      params.set('meja', tableVal.trim());
    }
    if (includeLocalSbConfig && sbInfo && !sbInfo.fromEnv) {
      params.set('sb_url', sbInfo.url);
      params.set('sb_key', sbInfo.key);
    }
    return `${origin}/order?${params.toString()}`;
  };

  const orderUrl = useMemo(
    () => buildOrderUrl(tableInput),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeOutlet?.id, selectedOutletId, tableInput, includeLocalSbConfig, sbInfo]
  );

  useEffect(() => {
    if (!isOpen || !orderUrl) return;
    let active = true;
    QRCode.toDataURL(orderUrl, {
      width: 340,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then(url => {
        if (active) setQrDataUrl(url);
      })
      .catch(err => {
        console.error('QR generation failed:', err);
      });

    return () => {
      active = false;
    };
  }, [isOpen, orderUrl]);

  if (!isOpen) return null;

  const handleAddTable = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeOutlet) return;

    const candidate = (newTableName.trim() || nextSuggestedTable).trim();
    if (!candidate) return;

    const alreadyExists = outletTables.some(
      t => t.toLowerCase() === candidate.toLowerCase()
    );
    if (alreadyExists) {
      setTableInput(candidate);
      setNewTableName('');
      showToast(`Meja "${candidate}" sudah ada — QR ditampilkan.`, 'info');
      return;
    }

    const updatedTables = [...outletTables, candidate];
    await handleSaveOutletTables(activeOutlet.id, updatedTables);
    setTableInput(candidate);
    setNewTableName('');
    showToast(`Meja ${candidate} ditambahkan & QR otomatis dibuat!`, 'success');
  };

  const handleRemoveTable = async (tbl: string) => {
    if (!activeOutlet) return;
    if (outletTables.length <= 1) {
      showToast('Minimal harus ada 1 meja terdaftar.', 'warning');
      return;
    }
    const updatedTables = outletTables.filter(t => t !== tbl);
    await handleSaveOutletTables(activeOutlet.id, updatedTables);
    if (tableInput === tbl) {
      setTableInput(updatedTables[0] || '');
    }
    showToast(`Meja ${tbl} dihapus.`, 'info');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderUrl);
      setCopied(true);
      showToast('Link order QR berhasil disalin!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      showToast('Gagal menyalin link.', 'error');
    }
  };

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    const safeTable = tableInput.trim() ? `meja-${tableInput.trim()}` : 'umum';
    link.href = qrDataUrl;
    link.download = `qr-kodpen-${activeOutlet?.code || 'outlet'}-${safeTable}.png`;
    link.click();
  };

  const handlePrintQrCard = () => {
    if (!qrDataUrl) return;
    const win = window.open('', '_blank', 'width=420,height=620');
    if (!win) return;
    const tableLabel = tableInput.trim() ? `MEJA ${tableInput.trim()}` : 'SELF ORDER';
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>QR Order - ${activeOutlet?.name || 'Kodpen Coffee'} (${tableLabel})</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      margin: 0;
      padding: 24px;
      display: flex;
      justify-content: center;
      background: #fff;
      color: #18181b;
    }
    .card {
      width: 300px;
      border: 2px solid #e4e4e7;
      border-radius: 20px;
      padding: 24px 20px;
      text-align: center;
    }
    .brand {
      font-size: 18px;
      font-weight: 800;
      margin: 0;
      color: #059669;
    }
    .outlet {
      font-size: 12px;
      color: #52525b;
      margin: 4px 0 14px;
    }
    .table-badge {
      display: inline-block;
      padding: 6px 16px;
      border-radius: 999px;
      background: #059669;
      color: #fff;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 0.04em;
      margin-bottom: 14px;
    }
    .qr {
      width: 220px;
      height: 220px;
      display: block;
      margin: 0 auto 14px;
    }
    .hint {
      font-size: 12px;
      font-weight: 600;
      color: #18181b;
      margin: 0;
    }
    .sub {
      font-size: 11px;
      color: #71717a;
      margin: 4px 0 0;
    }
    @media print {
      body { padding: 0; }
      .card { border-color: #d4d4d8; }
    }
  </style>
</head>
<body>
  <div class="card">
    <p class="brand">KODPEN COFFEE</p>
    <p class="outlet">${activeOutlet?.name || ''}</p>
    <div class="table-badge">${tableLabel}</div>
    <img class="qr" src="${qrDataUrl}" alt="QR Order" />
    <p class="hint">Scan QR untuk Pesan Menu</p>
    <p class="sub">Pesanan langsung masuk ke kasir • Bayar di kasir</p>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  const handlePrintAllTables = async () => {
    setIsPrintingAll(true);
    try {
      const cards = await Promise.all(
        outletTables.map(async tbl => {
          const url = buildOrderUrl(tbl);
          const dataUrl = await QRCode.toDataURL(url, {
            width: 260,
            margin: 2,
            errorCorrectionLevel: 'M',
            color: { dark: '#09090b', light: '#ffffff' },
          });
          return { tbl, dataUrl };
        })
      );

      const win = window.open('', '_blank', 'width=900,height=700');
      if (!win) return;
      win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Semua QR Meja - ${activeOutlet?.name || 'Kodpen Coffee'}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 16px; color: #18181b; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .card { border: 1.5px solid #d4d4d8; border-radius: 16px; padding: 16px; text-align: center; page-break-inside: avoid; }
    .brand { font-size: 14px; font-weight: 800; color: #059669; margin: 0; }
    .outlet { font-size: 11px; color: #52525b; margin: 2px 0 8px; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; background: #059669; color: #fff; font-size: 12px; font-weight: 800; margin-bottom: 10px; }
    img { width: 160px; height: 160px; display: block; margin: 0 auto 8px; }
    .hint { font-size: 11px; font-weight: 600; margin: 0; }
  </style>
</head>
<body>
  <div class="grid">
    ${cards
      .map(
        c => `<div class="card">
      <p class="brand">KODPEN COFFEE</p>
      <p class="outlet">${activeOutlet?.name || ''}</p>
      <div class="badge">MEJA ${c.tbl}</div>
      <img src="${c.dataUrl}" alt="QR Meja ${c.tbl}" />
      <p class="hint">Scan QR untuk Pesan Menu</p>
    </div>`
      )
      .join('')}
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
      win.document.close();
    } finally {
      setIsPrintingAll(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-xl border border-zinc-200 max-h-[92vh] overflow-y-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-base">QR Self-Order Pelanggan</h3>
              <p className="text-[11px] text-zinc-500">
                Tambah meja &amp; QR code langsung otomatis dibuat
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Outlet & Table Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-zinc-700 mb-1 flex items-center gap-1">
              <Store className="w-3.5 h-3.5 text-zinc-400" />
              <span>Outlet</span>
            </label>
            <select
              disabled={lockOutlet}
              value={activeOutlet?.id || selectedOutletId}
              onChange={e => setSelectedOutletId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-70"
            >
              {outlets.map(o => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 mb-1 flex items-center gap-1">
              <Hash className="w-3.5 h-3.5 text-zinc-400" />
              <span>Nomor Meja Aktif</span>
            </label>
            <input
              type="text"
              value={tableInput}
              onChange={e => setTableInput(e.target.value)}
              placeholder="Contoh: 1 / VIP 1 / Kosongkan"
              className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>
        </div>

        {/* Tambah Meja Baru (Otomatis Generate QR) */}
        <form onSubmit={handleAddTable} className="flex items-center gap-2 text-xs">
          <input
            type="text"
            value={newTableName}
            onChange={e => setNewTableName(e.target.value)}
            placeholder={`Tambah meja baru (otomatis: ${nextSuggestedTable}, atau VIP 1)`}
            className="flex-1 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 shrink-0 shadow-2xs transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Meja</span>
          </button>
        </form>

        {/* Daftar Meja Tersimpan */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-500">
              Pilih Meja ({outletTables.length} meja):
            </span>
            <button
              type="button"
              onClick={handlePrintAllTables}
              disabled={isPrintingAll}
              className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <Printer className="w-3 h-3" />
              <span>{isPrintingAll ? 'Menyiapkan...' : `Cetak Semua (${outletTables.length})`}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {outletTables.map(num => {
              const selected = tableInput === num;
              return (
                <div
                  key={num}
                  className={`inline-flex items-center rounded-lg border text-[11px] font-semibold transition ${
                    selected
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setTableInput(num)}
                    className="px-2.5 py-1"
                  >
                    Meja {num}
                  </button>
                  {outletTables.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTable(num)}
                      title={`Hapus Meja ${num}`}
                      className={`pr-1.5 py-1 text-[10px] opacity-70 hover:opacity-100 ${
                        selected ? 'text-white' : 'text-zinc-400 hover:text-rose-600'
                      }`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => setTableInput('')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                tableInput === ''
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              Umum
            </button>
          </div>
        </div>

        {/* Preview Card */}
        <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-5 flex flex-col items-center text-center">
          <p className="text-xs font-bold text-emerald-700 tracking-wide uppercase">
            {activeOutlet?.name}
          </p>
          <span className="mt-1.5 mb-3 px-3 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
            {tableInput.trim() ? `MEJA ${tableInput.trim()}` : 'SELF ORDER'}
          </span>

          <div className="bg-white p-3 rounded-2xl border border-zinc-200 shadow-2xs">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR Order Meja"
                className="w-48 h-48 object-contain"
              />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-xs text-zinc-400">
                Membuat QR...
              </div>
            )}
          </div>

          <p className="mt-3 text-[11px] text-zinc-500">
            Pelanggan scan QR → isi nama → pesan menu → otomatis masuk ke Draft Kasir.
          </p>
        </div>

        {sbInfo && !sbInfo.fromEnv && (
          <label className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-[11px] text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeLocalSbConfig}
              onChange={e => setIncludeLocalSbConfig(e.target.checked)}
              className="mt-0.5 accent-emerald-600"
            />
            <span>
              Sertakan konfigurasi Supabase browser ke link QR agar bisa diakses langsung dari HP pelanggan.
            </span>
          </label>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!qrDataUrl}
            className="py-2.5 px-3 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 font-semibold flex items-center justify-center gap-1.5 transition disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-zinc-600" />
            <span>Unduh PNG</span>
          </button>

          <button
            type="button"
            onClick={handlePrintQrCard}
            disabled={!qrDataUrl}
            className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center gap-1.5 transition shadow-xs disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Kartu QR</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="py-2.5 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200/70 text-zinc-800 font-semibold flex items-center justify-center gap-1.5 transition"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4 text-zinc-600" />
            )}
            <span>{copied ? 'Tersalin' : 'Salin Link'}</span>
          </button>

          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200/70 text-zinc-800 font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <ExternalLink className="w-4 h-4 text-zinc-600" />
            <span>Buka Halaman Order</span>
          </a>
        </div>
      </div>
    </div>
  );
}
