import { Transaction, Outlet, Product } from './types';
import { formatRupiah, formatDateTime } from './KodpenContext';

export type PaperWidth = '58mm' | '80mm';
export type ThermalTransport = 'bluetooth' | 'usb' | 'serial';
export type AddOnsTarget = 'auto' | 'barista' | 'dapur' | 'both';

export interface ReceiptPrintOptions {
  products?: Product[];
  addOnsTarget?: AddOnsTarget;
}

export function partitionReceiptItems(
  tx: Transaction,
  products: Product[] = [],
  addOnsTarget: AddOnsTarget = 'auto'
) {
  const items = (tx.items || []) as any[];
  const baristaCore: any[] = [];
  const dapurCore: any[] = [];
  const addOns: any[] = [];
  const autoBaristaAddOns: any[] = [];
  const autoDapurAddOns: any[] = [];
  const autoFallbackAddOns: any[] = [];

  for (const it of items) {
    const matchedProd = products.find(
      p => p.id === it.productId || p.name?.toLowerCase() === (it.name || it.product_name || '').toLowerCase()
    );
    const cat = String(it.category || matchedProd?.category || '').toLowerCase().trim();

    if (cat.includes('add')) {
      addOns.push(it);
      const subCat = String(it.addOnCategory || matchedProd?.addOnCategory || '').toLowerCase().trim();
      if (subCat.includes('makanan') || subCat.includes('snack')) {
        autoDapurAddOns.push(it);
      } else if (subCat.includes('kopi')) {
        autoBaristaAddOns.push(it);
      } else {
        autoFallbackAddOns.push(it);
      }
    } else if (cat.includes('makanan') || cat.includes('snack')) {
      dapurCore.push(it);
    } else {
      baristaCore.push(it);
    }
  }

  let resolvedTarget: 'barista' | 'dapur' | 'both' = 'both';
  let baristaItems: any[];
  let dapurItems: any[];

  if (addOnsTarget === 'auto') {
    let fallbackToBarista = false;
    let fallbackToDapur = false;
    if (baristaCore.length > 0 && dapurCore.length === 0) {
      fallbackToBarista = true;
      resolvedTarget = 'barista';
    } else if (dapurCore.length > 0 && baristaCore.length === 0) {
      fallbackToDapur = true;
      resolvedTarget = 'dapur';
    } else {
      fallbackToBarista = true;
      fallbackToDapur = true;
      resolvedTarget = 'both';
    }

    baristaItems = [
      ...baristaCore,
      ...autoBaristaAddOns,
      ...(fallbackToBarista ? autoFallbackAddOns : []),
    ];
    dapurItems = [
      ...dapurCore,
      ...autoDapurAddOns,
      ...(fallbackToDapur ? autoFallbackAddOns : []),
    ];
  } else {
    resolvedTarget = addOnsTarget;
    baristaItems = [
      ...baristaCore,
      ...(addOnsTarget === 'barista' || addOnsTarget === 'both' ? addOns : []),
    ];
    dapurItems = [
      ...dapurCore,
      ...(addOnsTarget === 'dapur' || addOnsTarget === 'both' ? addOns : []),
    ];
  }

  const totalTickets = 1 + (baristaItems.length > 0 ? 1 : 0) + (dapurItems.length > 0 ? 1 : 0);

  return {
    customerItems: items,
    baristaItems,
    dapurItems,
    addOnItems: addOns,
    hasBaristaCore: baristaCore.length > 0,
    hasDapurCore: dapurCore.length > 0,
    resolvedTarget,
    totalTickets,
  };
}

const STORAGE_WIDTH_KEY = 'kodpen_printer_width';
const STORAGE_BAUD_KEY = 'kodpen_printer_baud';

// UUID Service BLE umum untuk printer thermal (Eppos, Panda, VSC, RPP02N, XPrinter, BellaV, dll)
const THERMAL_BLE_SERVICES = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  '0000ff00-0000-1000-8000-00805f9b34fb',
  '0000ffe0-0000-1000-8000-00805f9b34fb',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '0000ae30-0000-1000-8000-00805f9b34fb',
  '0000af30-0000-1000-8000-00805f9b34fb',
  'bef8d6c9-9c21-4c9e-b632-bd58c1009f9f',
];

interface CachedBluetooth {
  device: any;
  characteristic: any;
  name: string;
}

interface CachedUsb {
  device: any;
  interfaceNumber: number;
  endpointNumber: number;
  name: string;
}

interface CachedSerial {
  port: any;
  baudRate: number;
  name: string;
}

let cachedBle: CachedBluetooth | null = null;
let cachedUsb: CachedUsb | null = null;
let cachedSerial: CachedSerial | null = null;

export function getSavedPaperWidth(): PaperWidth {
  if (typeof window === 'undefined') return '58mm';
  const saved = localStorage.getItem(STORAGE_WIDTH_KEY);
  return saved === '80mm' ? '80mm' : '58mm';
}

export function savePaperWidth(width: PaperWidth): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_WIDTH_KEY, width);
}

export function getSavedBaudRate(): number {
  if (typeof window === 'undefined') return 9600;
  const raw = Number(localStorage.getItem(STORAGE_BAUD_KEY));
  return raw === 115200 ? 115200 : 9600;
}

export function saveBaudRate(baud: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_BAUD_KEY, String(baud));
}

export function getConnectedPrinterNames() {
  return {
    bluetooth: cachedBle?.device?.gatt?.connected ? cachedBle.name : null,
    usb: cachedUsb?.device?.opened ? cachedUsb.name : null,
    serial: cachedSerial?.port ? cachedSerial.name : null,
  };
}

export function isWebBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
}

export function isWebUsbSupported(): boolean {
  return typeof navigator !== 'undefined' && 'usb' in navigator;
}

export function isWebSerialSupported(): boolean {
  return typeof navigator !== 'undefined' && 'serial' in navigator;
}

function sanitizeAscii(text: string): string {
  return (text || '')
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, '')
    .trim();
}

function padTwoCols(left: string, right: string, maxCols: number): string {
  const cleanLeft = sanitizeAscii(left);
  const cleanRight = sanitizeAscii(right);
  const minSpace = 1;
  const availableLeft = Math.max(4, maxCols - cleanRight.length - minSpace);
  const truncatedLeft = cleanLeft.length > availableLeft ? cleanLeft.slice(0, availableLeft) : cleanLeft;
  const spaces = Math.max(minSpace, maxCols - truncatedLeft.length - cleanRight.length);
  return `${truncatedLeft}${' '.repeat(spaces)}${cleanRight}`;
}

function wrapText(text: string, maxCols: number): string[] {
  const clean = sanitizeAscii(text);
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxCols) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildEscPosReceipt(
  tx: Transaction,
  outlet: Outlet | undefined,
  width: PaperWidth = '58mm',
  options?: ReceiptPrintOptions
): Uint8Array {
  const cols = width === '80mm' ? 48 : 32;
  const dash = '-'.repeat(cols);
  const encoder = new TextEncoder();
  const chunks: number[] = [];

  const pushBytes = (...bytes: number[]) => {
    for (const b of bytes) chunks.push(b);
  };
  const pushLine = (line = '') => {
    const encoded = encoder.encode(line + '\n');
    for (let i = 0; i < encoded.length; i++) chunks.push(encoded[i]);
  };

  const ESC = 0x1b;
  const GS = 0x1d;

  const initPrinter = () => pushBytes(ESC, 0x40);
  const alignCenter = () => pushBytes(ESC, 0x61, 0x01);
  const alignLeft = () => pushBytes(ESC, 0x61, 0x00);
  const boldOn = () => pushBytes(ESC, 0x45, 0x01);
  const boldOff = () => pushBytes(ESC, 0x45, 0x00);
  const sizeNormal = () => pushBytes(GS, 0x21, 0x00);
  const sizeHeader = () => pushBytes(GS, 0x21, 0x01);

  initPrinter();

  const custName = sanitizeAscii(tx.customerName || (tx as any).customer_name || '');
  const tblNum = sanitizeAscii(tx.tableNumber || (tx as any).table_number || '');
  const cashier = sanitizeAscii(tx.cashierName || (tx as any).cashier_name || 'Kasir');
  const discountVal = Number(tx.discount) || 0;
  const {
    customerItems,
    baristaItems,
    dapurItems,
    totalTickets,
  } = partitionReceiptItems(tx, options?.products || [], options?.addOnsTarget || 'auto');

  let ticketSeq = 1;

  // === BAGIAN 1: CUSTOMER ===
  alignCenter();
  boldOn();
  pushLine(`[${ticketSeq}/${totalTickets}] STRUK CUSTOMER`);
  sizeHeader();
  pushLine('KODPEN COFFEE');
  sizeNormal();
  boldOff();
  pushLine(sanitizeAscii(outlet?.name || 'Cabang POS'));
  for (const line of wrapText(outlet?.address || 'Jl. Kopi Nikmat Indonesia', cols)) {
    pushLine(line);
  }

  alignLeft();
  pushLine(dash);

  pushLine(padTwoCols('No. Struk:', tx.id, cols));
  pushLine(padTwoCols('Waktu:', formatDateTime(tx.timestamp || ''), cols));
  pushLine(padTwoCols('Kasir:', cashier, cols));
  if (custName) {
    pushLine(padTwoCols('Pelanggan:', custName, cols));
  }
  if (tblNum) {
    pushLine(padTwoCols('No. Meja:', tblNum, cols));
  }
  pushLine(padTwoCols('Metode:', tx.method || 'Tunai', cols));
  pushLine(dash);

  for (const it of customerItems) {
    const itemName = sanitizeAscii(it.name || it.product_name || 'Item');
    const qty = Number(it.qty || 1);
    const price = Number(it.price || 0);
    for (const line of wrapText(itemName, cols)) {
      pushLine(line);
    }
    pushLine(padTwoCols(`${qty} x ${formatRupiah(price)}`, formatRupiah(qty * price), cols));
  }
  pushLine(dash);

  pushLine(padTwoCols('Subtotal:', formatRupiah(tx.subtotal || 0), cols));
  if (discountVal > 0) {
    pushLine(padTwoCols('Potongan:', `-${formatRupiah(discountVal)}`, cols));
  }
  boldOn();
  pushLine(padTwoCols('TOTAL:', formatRupiah(tx.total || 0), cols));
  boldOff();
  pushLine(padTwoCols('Bayar:', formatRupiah(tx.paid || 0), cols));
  pushLine(padTwoCols('Kembalian:', formatRupiah(tx.change || 0), cols));
  pushLine(dash);

  alignCenter();
  pushLine('Terima kasih atas kunjungan Anda!');
  pushLine('Semoga harimu menyenangkan');
  pushLine('');

  const printTicketCopy = (label: string, copyItems: any[]) => {
    alignCenter();
    pushLine('- - - - - POTONG DISINI - - - - -'.slice(0, cols));
    pushLine('');
    boldOn();
    sizeHeader();
    pushLine(label);
    sizeNormal();
    boldOff();
    pushLine(sanitizeAscii(outlet?.name || 'Cabang POS'));
    alignLeft();
    pushLine(dash);
    pushLine(padTwoCols('No. Struk:', tx.id, cols));
    pushLine(padTwoCols('Waktu:', formatDateTime(tx.timestamp || ''), cols));
    if (custName) pushLine(padTwoCols('Pelanggan:', custName, cols));
    if (tblNum) pushLine(padTwoCols('No. Meja:', tblNum, cols));
    pushLine(dash);
    for (const it of copyItems) {
      const itemName = sanitizeAscii(it.name || it.product_name || 'Item');
      const qty = Number(it.qty || 1);
      boldOn();
      pushLine(padTwoCols(itemName, `${qty}x`, cols));
      boldOff();
    }
    pushLine(dash);
    pushLine('');
  };

  // === BAGIAN BARISTA (jika ada menu Barista / Add Ons ke Barista) ===
  if (baristaItems.length > 0) {
    ticketSeq += 1;
    printTicketCopy(`[${ticketSeq}/${totalTickets}] BARISTA`, baristaItems);
  }

  // === BAGIAN DAPUR (jika ada menu Makanan & Snack / Add Ons ke Dapur) ===
  if (dapurItems.length > 0) {
    ticketSeq += 1;
    printTicketCopy(`[${ticketSeq}/${totalTickets}] DAPUR`, dapurItems);
  }

  pushLine('');
  pushLine('');

  // Partial cut (diabaikan otomatis oleh printer mini tanpa cutter)
  pushBytes(GS, 0x56, 0x42, 0x00);

  return new Uint8Array(chunks);
}

async function writeBleBytes(characteristic: any, data: Uint8Array): Promise<void> {
  const chunkSize = 20;
  for (let offset = 0; offset < data.length; offset += chunkSize) {
    const slice = data.slice(offset, offset + chunkSize);
    if (characteristic.properties?.writeWithoutResponse && typeof characteristic.writeValueWithoutResponse === 'function') {
      await characteristic.writeValueWithoutResponse(slice);
    } else if (typeof characteristic.writeValueWithResponse === 'function') {
      await characteristic.writeValueWithResponse(slice);
    } else {
      await characteristic.writeValue(slice);
    }
    await new Promise(resolve => setTimeout(resolve, 18));
  }
}

async function resolveBleCharacteristic(device: any): Promise<any> {
  const server = device.gatt.connected ? device.gatt : await device.gatt.connect();
  const services = await server.getPrimaryServices();
  for (const service of services) {
    try {
      const chars = await service.getCharacteristics();
      for (const ch of chars) {
        if (ch.properties?.write || ch.properties?.writeWithoutResponse) {
          return ch;
        }
      }
    } catch {
      // Lanjut cek service berikutnya
    }
  }
  throw new Error('Karakteristik tulis Bluetooth tidak ditemukan pada printer ini.');
}

export async function connectBluetoothPrinter(forceNew = false): Promise<string> {
  if (!isWebBluetoothSupported()) {
    throw new Error('Browser ini tidak mendukung Web Bluetooth. Gunakan Google Chrome / Edge di HTTPS atau localhost.');
  }

  if (!forceNew && cachedBle?.device?.gatt?.connected && cachedBle.characteristic) {
    return cachedBle.name;
  }

  const bt = (navigator as any).bluetooth;
  const device = await bt.requestDevice({
    acceptAllDevices: true,
    optionalServices: THERMAL_BLE_SERVICES,
  });

  const char = await resolveBleCharacteristic(device);
  const name = device.name || 'Printer Bluetooth';

  device.addEventListener?.('gattserverdisconnected', () => {
    if (cachedBle?.device?.id === device.id) {
      cachedBle = null;
    }
  });

  cachedBle = { device, characteristic: char, name };
  return name;
}

export async function printViaBluetooth(
  tx: Transaction,
  outlet: Outlet | undefined,
  width: PaperWidth,
  options?: ReceiptPrintOptions
): Promise<string> {
  if (!cachedBle?.device) {
    await connectBluetoothPrinter(false);
  } else if (!cachedBle.device.gatt?.connected) {
    cachedBle.characteristic = await resolveBleCharacteristic(cachedBle.device);
  }

  if (!cachedBle?.characteristic) {
    throw new Error('Printer Bluetooth belum terhubung.');
  }

  const bytes = buildEscPosReceipt(tx, outlet, width, options);
  await writeBleBytes(cachedBle.characteristic, bytes);
  return cachedBle.name;
}

export async function connectUsbPrinter(forceNew = false): Promise<string> {
  if (!isWebUsbSupported()) {
    throw new Error('Browser ini tidak mendukung WebUSB. Gunakan Google Chrome / Edge.');
  }

  if (!forceNew && cachedUsb?.device?.opened) {
    return cachedUsb.name;
  }

  const usb = (navigator as any).usb;
  let device: any = null;

  if (!forceNew) {
    const authorized = await usb.getDevices();
    if (authorized?.length > 0) {
      device = authorized[0];
    }
  }

  if (!device) {
    device = await usb.requestDevice({
      filters: [{ classCode: 0x07 }, { classCode: 0xff }],
    }).catch(() => usb.requestDevice({ filters: [] }));
  }

  await device.open();
  if (device.configuration === null && device.configurations?.length > 0) {
    await device.selectConfiguration(device.configurations[0].configurationValue);
  }

  let foundInterface: number | null = null;
  let foundEndpoint: number | null = null;
  const interfaces = device.configuration?.interfaces || [];
  for (const iface of interfaces) {
    for (const alt of iface.alternates || []) {
      const outEp = (alt.endpoints || []).find((ep: any) => ep.direction === 'out');
      if (outEp) {
        foundInterface = iface.interfaceNumber;
        foundEndpoint = outEp.endpointNumber;
        break;
      }
    }
    if (foundInterface !== null) break;
  }

  if (foundInterface === null || foundEndpoint === null) {
    throw new Error('Endpoint output USB printer tidak ditemukan.');
  }

  try {
    await device.claimInterface(foundInterface);
  } catch (err: any) {
    throw new Error(
      'USB diklaim oleh driver OS Windows. Jika driver printer sudah terpasang di Windows, langsung gunakan tombol "Cetak Browser / OS". (' +
      (err?.message || 'Access denied') + ')'
    );
  }

  const name = device.productName || 'Printer USB';
  cachedUsb = {
    device,
    interfaceNumber: foundInterface,
    endpointNumber: foundEndpoint,
    name,
  };
  return name;
}

export async function printViaUsb(
  tx: Transaction,
  outlet: Outlet | undefined,
  width: PaperWidth,
  options?: ReceiptPrintOptions
): Promise<string> {
  if (!cachedUsb?.device?.opened) {
    await connectUsbPrinter(false);
  }
  if (!cachedUsb) {
    throw new Error('Printer USB belum terhubung.');
  }

  const bytes = buildEscPosReceipt(tx, outlet, width, options);
  await cachedUsb.device.transferOut(cachedUsb.endpointNumber, bytes);
  return cachedUsb.name;
}

export async function connectSerialPrinter(baudRate: number, forceNew = false): Promise<string> {
  if (!isWebSerialSupported()) {
    throw new Error('Browser ini tidak mendukung Web Serial. Gunakan Chrome / Edge di Desktop atau Android dengan OTG.');
  }

  if (!forceNew && cachedSerial?.port?.writable) {
    return cachedSerial.name;
  }

  const serial = (navigator as any).serial;
  let port: any = null;
  if (!forceNew) {
    const ports = await serial.getPorts();
    if (ports?.length > 0) port = ports[0];
  }
  if (!port) {
    port = await serial.requestPort();
  }

  if (!port.readable && !port.writable) {
    await port.open({ baudRate });
  }

  const info = port.getInfo?.() || {};
  const label = info.usbProductId
    ? `Serial USB (${info.usbVendorId?.toString(16)}:${info.usbProductId?.toString(16)})`
    : 'Port Serial / COM';

  cachedSerial = { port, baudRate, name: label };
  return label;
}

export async function printViaSerial(
  tx: Transaction,
  outlet: Outlet | undefined,
  width: PaperWidth,
  baudRate: number,
  options?: ReceiptPrintOptions
): Promise<string> {
  if (!cachedSerial?.port?.writable) {
    await connectSerialPrinter(baudRate, false);
  }
  if (!cachedSerial?.port?.writable) {
    throw new Error('Port Serial / COM tidak siap ditulis.');
  }

  const bytes = buildEscPosReceipt(tx, outlet, width, options);
  const writer = cachedSerial.port.writable.getWriter();
  try {
    await writer.write(bytes);
  } finally {
    writer.releaseLock();
  }
  return cachedSerial.name;
}

export function printViaRawBT(
  tx: Transaction,
  outlet: Outlet | undefined,
  width: PaperWidth,
  options?: ReceiptPrintOptions
): void {
  const bytes = buildEscPosReceipt(tx, outlet, width, options);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  window.location.href = `rawbt:base64,${base64}`;
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printReceiptViaBrowser(
  tx: Transaction,
  outlet: Outlet | undefined,
  width: PaperWidth = '58mm',
  options?: ReceiptPrintOptions
): void {
  if (typeof document === 'undefined') return;

  const custName = tx.customerName || (tx as any).customer_name;
  const tblNum = tx.tableNumber || (tx as any).table_number;
  const cashier = tx.cashierName || (tx as any).cashier_name || 'Kasir';
  const discountVal = Number(tx.discount) || 0;

  const {
    customerItems,
    baristaItems,
    dapurItems,
    totalTickets,
  } = partitionReceiptItems(tx, options?.products || [], options?.addOnsTarget || 'auto');

  const itemsHtml = customerItems
    .map((it: any) => {
      const name = escapeHtml(it.name || it.product_name || 'Item');
      const qty = Number(it.qty || 1);
      const price = Number(it.price || 0);
      return `
        <div class="item">
          <div class="row bold">
            <span>${name}</span>
            <span>${escapeHtml(formatRupiah(price * qty))}</span>
          </div>
          <div class="sub">${qty} x ${escapeHtml(formatRupiah(price))}</div>
        </div>
      `;
    })
    .join('');

  const renderOrderList = (list: any[]) =>
    list
      .map((it: any) => {
        const name = escapeHtml(it.name || it.product_name || 'Item');
        const qty = Number(it.qty || 1);
        return `<div class="row bold" style="margin-bottom:2px;"><span>${name}</span><span>${qty}x</span></div>`;
      })
      .join('');

  const renderStationHtml = (title: string, list: any[]) => `
    <div class="cut-line">- - - POTONG DISINI - - -</div>
    <div class="center">
      <div class="badge">${escapeHtml(title)}</div>
      <div class="sub bold">${escapeHtml(outlet?.name || 'Cabang POS')}</div>
    </div>
    <div class="divider"></div>
    <div class="sub">
      <div class="row"><span>No. Struk:</span><span class="bold">${escapeHtml(tx.id)}</span></div>
      <div class="row"><span>Waktu:</span><span>${escapeHtml(formatDateTime(tx.timestamp || ''))}</span></div>
      ${custName ? `<div class="row"><span>Pelanggan:</span><span class="bold">${escapeHtml(custName)}</span></div>` : ''}
      ${tblNum ? `<div class="row"><span>No. Meja:</span><span class="bold">${escapeHtml(tblNum)}</span></div>` : ''}
    </div>
    <div class="divider"></div>
    <div class="sub">${renderOrderList(list)}</div>
    <div class="divider"></div>
  `;

  let ticketSeq = 1;
  const baristaSectionHtml = baristaItems.length > 0
    ? renderStationHtml(`${++ticketSeq}/${totalTickets} • BARISTA`, baristaItems)
    : '';
  const dapurSectionHtml = dapurItems.length > 0
    ? renderStationHtml(`${++ticketSeq}/${totalTickets} • DAPUR`, dapurItems)
    : '';

  const pageWidth = width === '80mm' ? '80mm' : '58mm';
  const contentWidth = width === '80mm' ? '72mm' : '50mm';

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Struk ${escapeHtml(tx.id)}</title>
  <style>
    @page {
      size: ${pageWidth} auto;
      margin: 2mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      color: #000000 !important;
      background: #ffffff !important;
    }
    html, body {
      width: ${contentWidth};
      font-family: 'Courier New', Courier, monospace;
      font-size: ${width === '80mm' ? '12px' : '11px'};
      line-height: 1.35;
      padding: 2mm 1mm;
    }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .title { font-size: ${width === '80mm' ? '15px' : '13px'}; font-weight: 800; letter-spacing: 0.5px; }
    .badge { display: inline-block; border: 1px solid #000; padding: 1px 6px; font-size: 10px; font-weight: 800; margin-bottom: 3px; }
    .sub { font-size: ${width === '80mm' ? '11px' : '10px'}; }
    .divider { border-top: 1px dashed #000; margin: 6px 0; }
    .cut-line { border-top: 1px dashed #000; margin: 12px 0 8px; padding-top: 4px; text-align: center; font-size: 9px; letter-spacing: 1px; }
    .row { display: flex; justify-content: space-between; gap: 6px; }
    .row span:last-child { text-align: right; white-space: nowrap; }
    .item { margin-bottom: 4px; }
    .total-row { font-size: ${width === '80mm' ? '13px' : '12px'}; font-weight: 800; padding-top: 3px; border-top: 1px solid #000; margin-top: 3px; }
    .footer { margin-top: 8px; text-align: center; font-size: 10px; }
  </style>
</head>
<body>
  <!-- 1. CUSTOMER -->
  <div class="center">
    <div class="badge">1/${totalTickets} • STRUK CUSTOMER</div>
    <div class="title">KODPEN COFFEE</div>
    <div class="sub bold">${escapeHtml(outlet?.name || 'Cabang POS')}</div>
    <div class="sub">${escapeHtml(outlet?.address || 'Jl. Kopi Nikmat Indonesia')}</div>
  </div>
  <div class="divider"></div>
  <div class="sub">
    <div class="row"><span>No. Struk:</span><span class="bold">${escapeHtml(tx.id)}</span></div>
    <div class="row"><span>Waktu:</span><span>${escapeHtml(formatDateTime(tx.timestamp || ''))}</span></div>
    <div class="row"><span>Kasir:</span><span>${escapeHtml(cashier)}</span></div>
    ${custName ? `<div class="row"><span>Pelanggan:</span><span class="bold">${escapeHtml(custName)}</span></div>` : ''}
    ${tblNum ? `<div class="row"><span>No. Meja:</span><span class="bold">${escapeHtml(tblNum)}</span></div>` : ''}
    <div class="row"><span>Metode:</span><span class="bold">${escapeHtml(tx.method || 'Tunai')}</span></div>
  </div>
  <div class="divider"></div>
  <div>${itemsHtml}</div>
  <div class="divider"></div>
  <div class="sub">
    <div class="row"><span>Subtotal:</span><span>${escapeHtml(formatRupiah(tx.subtotal || 0))}</span></div>
    ${discountVal > 0 ? `<div class="row"><span>Potongan:</span><span>-${escapeHtml(formatRupiah(discountVal))}</span></div>` : ''}
    <div class="row total-row"><span>TOTAL:</span><span>${escapeHtml(formatRupiah(tx.total || 0))}</span></div>
    <div class="row"><span>Bayar:</span><span>${escapeHtml(formatRupiah(tx.paid || 0))}</span></div>
    <div class="row"><span>Kembalian:</span><span>${escapeHtml(formatRupiah(tx.change || 0))}</span></div>
  </div>
  <div class="divider"></div>
  <div class="footer">
    <div>Terima kasih atas kunjungan Anda!</div>
    <div>Semoga harimu menyenangkan</div>
  </div>

  ${baristaSectionHtml}
  ${dapurSectionHtml}
</body>
</html>`;

  const existing = document.getElementById('kodpen-print-iframe');
  if (existing) existing.remove();

  const iframe = document.createElement('iframe');
  iframe.id = 'kodpen-print-iframe';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      window.print();
    }
    setTimeout(() => {
      iframe.remove();
    }, 3000);
  }, 150);
}
